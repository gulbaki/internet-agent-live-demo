/**
 * FINAL — Sunum sonrası "gerçek dünyada işe yarayan mini-agent".
 *
 * Özellikler:
 * - Multi-tool (dns_lookup, ping, http_get)
 * - Guardrails (max iters, allowlist, timeout, truncation)
 * - Kanıt (evidence) + next steps formatı
 *
 * Sahne notu (kapanış):
 * - "Agent = Goal + Tools + Loop"
 * - "Loop'u güvenli hale getiren şey guardrail'ler"
 */
import { client } from "../steps/_openai.js";
import { createCli } from "../steps/_cli.js";
import { ping, dnsLookup, httpGet } from "../steps/_tools.js";

const context = [];

/* ---------------- TOOLS ---------------- */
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

const ALLOWED_TOOLS = new Set(tools.map(t => t.name));
const MAX_ITERS = 10;
const MAX_TOOL_OUTPUT_CHARS = 1600;

async function askLLM() {
  return client.responses.create({
    model: "openai/gpt-oss-120b",
    input: context,
    tools,
    instructions: [
      "You are an internet diagnostic agent.",
      "You MUST use tools for verification when answering connectivity/availability questions.",
      "Preferred order: dns_lookup -> ping -> http_get.",
      "Never invent tool outputs.",
      "Answer in Turkish with format:",
      "1) Sonuç (1-2 cümle)",
      "2) Kanıt (madde madde)",
      "3) Next steps (madde madde)"
    ].join("\n")
  });
}

async function runTool(name, args) {
  if (name === "dns_lookup") return await dnsLookup(args.host);
  if (name === "ping") return await ping(args.host, { count: 2, timeoutMs: 6000 });
  if (name === "http_get") return await httpGet(args.url, { timeoutMs: 8000 });
  throw new Error("Unknown tool: " + name);
}

async function processUser(userText) {
  context.push({ role: "user", content: userText });
  let response = await askLLM();

  for (let iter = 1; iter <= MAX_ITERS; iter++) {
    let toolUsed = false;

    for (const item of response.output ?? []) {
      if (item.type !== "function_call") continue;

      if (!ALLOWED_TOOLS.has(item.name)) {
        context.push(item);
        context.push({ type: "function_call_output", call_id: item.call_id, output: `ERROR: tool not allowed: ${item.name}` });
        toolUsed = true;
        continue;
      }

      let args = {};
      try { args = JSON.parse(item.arguments || "{}"); } catch {}

      console.log("tool call:", item.name, args);

      let result;
      try { result = await runTool(item.name, args); }
      catch (e) { result = { ok: false, error: e?.message ?? String(e) }; }

      const safe = (typeof result === "string")
        ? result.slice(0, MAX_TOOL_OUTPUT_CHARS)
        : JSON.stringify(result).slice(0, MAX_TOOL_OUTPUT_CHARS);

      // Tool call + output, mapped by call_id, is the standard way to feed results back. citeturn0search2
      context.push(item);
      context.push({ type: "function_call_output", call_id: item.call_id, output: safe });

      toolUsed = true;
    }

    if (!toolUsed) {
      const text = response.output_text ?? "";
      context.push({ role: "assistant", content: text });
      return text;
    }

    response = await askLLM();
  }

  const fallback = "Stopped: max iterations reached (guardrail).";
  context.push({ role: "assistant", content: fallback });
  return fallback;
}

createCli({
  title: "FINAL — Internet Agent hazır. (Ctrl+C çıkış)",
  handler: processUser
});
