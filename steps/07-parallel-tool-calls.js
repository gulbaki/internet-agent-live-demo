/**
 * STEP 6 — Parallel tool calls.
 *
 * Sahne notu:
 * - "Model ayni turda birden fazla tool isteyebilir."
 * - "Biz bu istekleri paralel calistirip toplam gecikmeyi dusuruyoruz."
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

async function askLLM({ input, previous_response_id }) {
  return client.responses.create({
    model: "openai/gpt-oss-120b",
    previous_response_id,
    input,
    tools,
    store: true,
    instructions: [
      "You are an internet diagnostic agent.",
      "When independent checks are possible, you may call multiple tools in the same response.",
      "Prefer: dns_lookup + http_get can be parallel, ping can follow as needed.",
      "Never invent tool outputs.",
      "Answer in Turkish with: Sonuc, Kanitlar, Next steps."
    ].join("\n")
  });
}

function safeJsonParse(s) {
  try { return JSON.parse(s || "{}"); } catch { return {}; }
}

async function runTool(name, args) {
  if (name === "dns_lookup") return await dnsLookup(args.host);
  if (name === "ping") return await ping(args.host, { count: 2, timeoutMs: 6000 });
  if (name === "http_get") return await httpGet(args.url, { timeoutMs: 8000 });
  throw new Error("Unknown tool: " + name);
}

async function runOneCall(call) {
  if (!ALLOWED_TOOLS.has(call.name)) {
    return {
      type: "function_call_output",
      call_id: call.call_id,
      output: `ERROR: tool not allowed: ${call.name}`
    };
  }

  const args = safeJsonParse(call.arguments);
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

  return {
    type: "function_call_output",
    call_id: call.call_id,
    output: safe
  };
}

async function processUser(userText) {
  let response = await askLLM({ input: userText, previous_response_id: undefined });

  for (let iter = 1; iter <= MAX_ITERS; iter++) {
    const calls = (response.output ?? []).filter(x => x.type === "function_call");
    if (calls.length === 0) return response.output_text ?? "";

    console.log(`[iter ${iter}] parallel tool calls: ${calls.length}`);
    const outputs = await Promise.all(calls.map(runOneCall));

    response = await askLLM({
      previous_response_id: response.id,
      input: outputs
    });
  }

  return "Stopped: max iterations reached (guardrail).";
}

createCli({
  title: "STEP 6 — Parallel tool calls. (Ctrl+C cikis)",
  handler: processUser
});
