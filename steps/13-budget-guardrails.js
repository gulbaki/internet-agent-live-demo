/**
 * STEP 13 — Budget & rate guardrails.
 *
 * Sahne notu:
 * - "Agent sadece dogru degil, ekonomik de calismali."
 * - Tool cagri butcesi ve istek hizi kod tarafinda zorunlu sinirlanir.
 */
import { client } from "./_openai.js";
import { createCli } from "./_cli.js";
import { ping, dnsLookup, httpGet } from "./_tools.js";

const tools = [
  {
    type: "function",
    name: "dns_lookup",
    description: "Resolve A/AAAA records for a host",
    parameters: {
      type: "object",
      properties: { host: { type: "string" } },
      required: ["host"]
    }
  },
  {
    type: "function",
    name: "ping",
    description: "Ping a host to check reachability",
    parameters: {
      type: "object",
      properties: { host: { type: "string" } },
      required: ["host"]
    }
  },
  {
    type: "function",
    name: "http_get",
    description: "HTTP GET and return status + latency",
    parameters: {
      type: "object",
      properties: { url: { type: "string", description: "full url, e.g. https://example.com" } },
      required: ["url"]
    }
  }
];

const ALLOWED_TOOLS = new Set(["dns_lookup", "ping", "http_get"]);
const MAX_ITERS = 8;
const MAX_TOOL_OUTPUT_CHARS = 1500;

// Session budget policy
const MAX_TOOL_CALLS_PER_SESSION = 24;
const MAX_HTTP_CALLS_PER_SESSION = 8;
const MIN_GAP_BETWEEN_TOOL_CALLS_MS = 400;

const budget = {
  startedAt: new Date().toISOString(),
  totalToolCalls: 0,
  totalHttpCalls: 0,
  blockedByBudget: 0
};

let lastToolCallAtMs = 0;

function safeJsonParse(s) {
  try { return JSON.parse(s || "{}"); } catch { return {}; }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function formatBudget() {
  return [
    `budget_started_at: ${budget.startedAt}`,
    `total_tool_calls: ${budget.totalToolCalls}/${MAX_TOOL_CALLS_PER_SESSION}`,
    `total_http_calls: ${budget.totalHttpCalls}/${MAX_HTTP_CALLS_PER_SESSION}`,
    `blocked_by_budget: ${budget.blockedByBudget}`,
    `min_gap_ms: ${MIN_GAP_BETWEEN_TOOL_CALLS_MS}`
  ].join("\n");
}

function resetBudget() {
  budget.startedAt = new Date().toISOString();
  budget.totalToolCalls = 0;
  budget.totalHttpCalls = 0;
  budget.blockedByBudget = 0;
}

function checkBudget(toolName) {
  if (budget.totalToolCalls >= MAX_TOOL_CALLS_PER_SESSION) {
    budget.blockedByBudget += 1;
    return { ok: false, reason: "toplam tool butcesi doldu" };
  }
  if (toolName === "http_get" && budget.totalHttpCalls >= MAX_HTTP_CALLS_PER_SESSION) {
    budget.blockedByBudget += 1;
    return { ok: false, reason: "http_get butcesi doldu" };
  }
  return { ok: true };
}

async function rateLimit() {
  const now = Date.now();
  const diff = now - lastToolCallAtMs;
  if (diff < MIN_GAP_BETWEEN_TOOL_CALLS_MS) {
    await sleep(MIN_GAP_BETWEEN_TOOL_CALLS_MS - diff);
  }
  lastToolCallAtMs = Date.now();
}

async function runTool(name, args) {
  await rateLimit();

  if (name === "dns_lookup") return await dnsLookup(args.host);
  if (name === "ping") return await ping(args.host, { count: 2, timeoutMs: 6000 });
  if (name === "http_get") return await httpGet(args.url, { timeoutMs: 8000 });
  throw new Error("Unknown tool: " + name);
}

async function askLLM({ input, previous_response_id }) {
  return client.responses.create({
    model: "openai/gpt-oss-120b",
    previous_response_id,
    input,
    tools,
    store: true,
    instructions: [
      "You are an internet diagnostic agent.",
      "Use tools when needed but avoid unnecessary repeated checks.",
      "Never invent tool outputs.",
      "Answer in Turkish with: Sonuc, Kanitlar, Next steps."
    ].join("\n")
  });
}

async function processUser(userText) {
  const text = userText.trim();

  if (text === "/budget") {
    return formatBudget();
  }
  if (text === "/reset_budget") {
    resetBudget();
    return "Butce sifirlandi.\n" + formatBudget();
  }
  if (text === "/help") {
    return [
      "Komutlar:",
      "- normal metin: teshis calistirir",
      "- /budget: anlik butce durumunu gosterir",
      "- /reset_budget: butce sayaçlarini sifirlar"
    ].join("\n");
  }

  let response = await askLLM({ input: text, previous_response_id: undefined });

  for (let iter = 1; iter <= MAX_ITERS; iter++) {
    const calls = (response.output ?? []).filter(x => x.type === "function_call");
    if (calls.length === 0) return response.output_text ?? "";

    const outputs = [];
    for (const call of calls) {
      const args = safeJsonParse(call.arguments);

      if (!ALLOWED_TOOLS.has(call.name)) {
        outputs.push({
          type: "function_call_output",
          call_id: call.call_id,
          output: `ERROR: tool not allowed: ${call.name}`
        });
        continue;
      }

      const budgetCheck = checkBudget(call.name);
      if (!budgetCheck.ok) {
        outputs.push({
          type: "function_call_output",
          call_id: call.call_id,
          output: `ERROR: blocked by budget: ${budgetCheck.reason}`
        });
        continue;
      }

      budget.totalToolCalls += 1;
      if (call.name === "http_get") budget.totalHttpCalls += 1;

      console.log("tool call:", call.name, args);
      let result;
      try {
        result = await runTool(call.name, args);
      } catch (e) {
        result = { ok: false, error: e?.message ?? String(e) };
      }

      const safe = (typeof result === "string")
        ? result.slice(0, MAX_TOOL_OUTPUT_CHARS)
        : JSON.stringify(result).slice(0, MAX_TOOL_OUTPUT_CHARS);

      outputs.push({
        type: "function_call_output",
        call_id: call.call_id,
        output: safe
      });
    }

    response = await askLLM({
      previous_response_id: response.id,
      input: outputs
    });
  }

  return "Stopped: max iterations reached (guardrail).";
}

createCli({
  title: "STEP 13 — Budget & rate guardrails. (/help, Ctrl+C cikis)",
  handler: processUser
});
