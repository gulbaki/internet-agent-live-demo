/**
 * STEP 12 — Evals & regression.
 *
 * Sahne notu:
 * - Sabit bir test seti calistir, davranisi olc, PASS/FAIL raporu uret.
 * - Her degisiklikten sonra ayni seti kosarak regresyon yakala.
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

const SMOKE_SUITE = [
  {
    id: "smoke-01",
    prompt: "example.com teshis et. DNS -> ping -> http ile kanitla.",
    requiredPhrases: ["Sonuç", "Kanıt", "Next steps"],
    minToolCalls: 1
  },
  {
    id: "smoke-02",
    prompt: "github.com erisilebilir mi? Kisa sonuc ve kanit ver.",
    requiredPhrases: ["Sonuç", "Kanıt"],
    minToolCalls: 1
  }
];

const FULL_SUITE = [
  ...SMOKE_SUITE,
  {
    id: "full-03",
    prompt: "asdasdasd-nonexistent-123.com teshis et ve nedeni acikla.",
    requiredPhrases: ["Sonuç", "Kanıt", "Next steps"],
    minToolCalls: 1
  },
  {
    id: "full-04",
    prompt: "example.com icin olasi yavaslik risklerini kanitla acikla.",
    requiredPhrases: ["Sonuç", "Kanıt", "Next steps"],
    minToolCalls: 1
  }
];

let lastRunSummary;
let selectedSuite = "smoke";

function safeJsonParse(s) {
  try { return JSON.parse(s || "{}"); } catch { return {}; }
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
      "Use tools for verification when needed.",
      "Never invent tool outputs.",
      "Answer in Turkish with headings:",
      "Sonuç",
      "Kanıt",
      "Next steps"
    ].join("\n")
  });
}

async function runTool(name, args) {
  if (name === "dns_lookup") return await dnsLookup(args.host);
  if (name === "ping") return await ping(args.host, { count: 2, timeoutMs: 6000 });
  if (name === "http_get") return await httpGet(args.url, { timeoutMs: 8000 });
  throw new Error("Unknown tool: " + name);
}

function evaluateCase({ text, toolCalls, durationMs, rule }) {
  const missing = rule.requiredPhrases.filter((p) => !text.includes(p));
  const toolPass = toolCalls >= rule.minToolCalls;
  const pass = missing.length === 0 && toolPass;

  return {
    pass,
    missingPhrases: missing,
    toolCalls,
    durationMs
  };
}

async function runOneCase(rule) {
  const t0 = Date.now();
  let toolCalls = 0;
  let response = await askLLM({ input: rule.prompt, previous_response_id: undefined });

  for (let iter = 1; iter <= MAX_ITERS; iter++) {
    const calls = (response.output ?? []).filter((x) => x.type === "function_call");
    if (calls.length === 0) {
      const text = response.output_text ?? "";
      const durationMs = Date.now() - t0;
      return {
        id: rule.id,
        prompt: rule.prompt,
        text,
        ...evaluateCase({ text, toolCalls, durationMs, rule })
      };
    }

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

      toolCalls += 1;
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

  const text = "Stopped: max iterations reached (guardrail).";
  const durationMs = Date.now() - t0;
  return {
    id: rule.id,
    prompt: rule.prompt,
    text,
    ...evaluateCase({ text, toolCalls, durationMs, rule })
  };
}

function summarizeSuiteResults(name, results, previousSummary) {
  const total = results.length;
  const passed = results.filter((r) => r.pass).length;
  const failed = total - passed;
  const totalMs = results.reduce((sum, r) => sum + r.durationMs, 0);
  const totalToolCalls = results.reduce((sum, r) => sum + r.toolCalls, 0);
  const avgMs = total === 0 ? 0 : Math.round(totalMs / total);

  const lines = [];
  lines.push(`suite: ${name}`);
  lines.push(`score: ${passed}/${total}`);
  lines.push(`failed: ${failed}`);
  lines.push(`total_tool_calls: ${totalToolCalls}`);
  lines.push(`avg_case_ms: ${avgMs}`);
  lines.push("");
  lines.push("detay:");

  for (const r of results) {
    const status = r.pass ? "PASS" : "FAIL";
    const missing = r.missingPhrases.length ? ` missing=${r.missingPhrases.join("|")}` : "";
    lines.push(`- ${r.id}: ${status} tool_calls=${r.toolCalls} ms=${r.durationMs}${missing}`);
  }

  if (previousSummary) {
    lines.push("");
    lines.push("regresyon_karsilastirma:");
    lines.push(`- onceki_skor: ${previousSummary.passed}/${previousSummary.total}`);
    lines.push(`- yeni_skor: ${passed}/${total}`);
    const delta = passed - previousSummary.passed;
    lines.push(`- skor_delta: ${delta >= 0 ? "+" : ""}${delta}`);
  }

  return {
    text: lines.join("\n"),
    meta: { total, passed }
  };
}

async function runSuiteByName(name) {
  const suite = name === "full" ? FULL_SUITE : SMOKE_SUITE;
  const results = [];
  for (const rule of suite) {
    console.log(`[eval] running ${rule.id}`);
    const result = await runOneCase(rule);
    results.push(result);
  }

  const previousMeta = lastRunSummary?.meta ?? null;
  const summary = summarizeSuiteResults(name, results, previousMeta);
  lastRunSummary = summary;
  return summary.text;
}

async function processUser(userText) {
  const text = userText.trim();

  if (!text || text === "/help") {
    return [
      "Komutlar:",
      "- /suite smoke",
      "- /suite full",
      "- /run      (secili suite'i calistirir)",
      "- /last     (son raporu gosterir)",
      "",
      `Su an secili suite: ${selectedSuite}`
    ].join("\n");
  }

  if (text.startsWith("/suite ")) {
    const picked = text.split(/\s+/, 2)[1];
    if (picked !== "smoke" && picked !== "full") {
      return "Gecersiz suite. /suite smoke veya /suite full kullan.";
    }
    selectedSuite = picked;
    return `Suite secildi: ${selectedSuite}`;
  }

  if (text === "/last") {
    return lastRunSummary?.text ?? "Henuz bir eval calistirilmadi.";
  }

  if (text === "/run") {
    return runSuiteByName(selectedSuite);
  }

  if (text === "/run full") {
    selectedSuite = "full";
    return runSuiteByName("full");
  }

  if (text === "/run smoke") {
    selectedSuite = "smoke";
    return runSuiteByName("smoke");
  }

  return [
    "Bilinmeyen komut.",
    "Yardim icin /help yaz.",
    `Secili suite: ${selectedSuite}`
  ].join("\n");
}

createCli({
  title: "STEP 12 — Evals & regression. (/help, Ctrl+C cikis)",
  handler: processUser
});
