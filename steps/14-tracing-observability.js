/**
 * STEP 14 — Tracing & observability.
 *
 * Sahne notu:
 * - Trace id ile bir user istegini uctan uca takip ediyoruz.
 * - LLM ve tool adimlarini span sureleriyle olcuyoruz.
 * - Tur sonunda metrik ozeti donuyoruz.
 */
import { randomUUID } from "node:crypto";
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

let lastTraceSummary;

function nowMs() {
  return Date.now();
}

function emitTrace(traceId, type, payload = {}) {
  const event = {
    ts: new Date().toISOString(),
    trace_id: traceId,
    type,
    ...payload
  };
  console.log("[trace]", JSON.stringify(event));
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
      "Answer in Turkish with: Sonuc, Kanitlar, Next steps."
    ].join("\n")
  });
}

async function processUser(userText) {
  const text = userText.trim();
  if (text === "/help") {
    return [
      "Komutlar:",
      "- normal metin: tracing acik teshis calistirir",
      "- /trace: son trace ozetini gosterir"
    ].join("\n");
  }
  if (text === "/trace") {
    return lastTraceSummary ?? "Henuz trace yok.";
  }

  const traceId = randomUUID();
  const tStart = nowMs();

  const stats = {
    llm_calls: 0,
    tool_calls: 0,
    tool_by_name: {
      dns_lookup: 0,
      ping: 0,
      http_get: 0
    },
    tool_latency_ms: {
      dns_lookup: 0,
      ping: 0,
      http_get: 0
    }
  };

  emitTrace(traceId, "request.start", { user_text: text.slice(0, 300) });

  const llmStart = nowMs();
  stats.llm_calls += 1;
  let response = await askLLM({ input: text, previous_response_id: undefined });
  emitTrace(traceId, "llm.done", {
    ms: nowMs() - llmStart,
    response_id: response.id,
    status: response.status ?? "unknown"
  });

  let stopReason = "completed";

  for (let iter = 1; iter <= MAX_ITERS; iter++) {
    const calls = (response.output ?? []).filter(x => x.type === "function_call");
    emitTrace(traceId, "iter.scan", { iter, function_calls: calls.length });

    if (calls.length === 0) {
      const totalMs = nowMs() - tStart;
      const answer = response.output_text ?? "";
      const summary = [
        `trace_id: ${traceId}`,
        `stop_reason: ${stopReason}`,
        `total_ms: ${totalMs}`,
        `llm_calls: ${stats.llm_calls}`,
        `tool_calls: ${stats.tool_calls}`,
        `tool_count_dns_lookup: ${stats.tool_by_name.dns_lookup}`,
        `tool_count_ping: ${stats.tool_by_name.ping}`,
        `tool_count_http_get: ${stats.tool_by_name.http_get}`,
        `tool_latency_dns_lookup_ms: ${stats.tool_latency_ms.dns_lookup}`,
        `tool_latency_ping_ms: ${stats.tool_latency_ms.ping}`,
        `tool_latency_http_get_ms: ${stats.tool_latency_ms.http_get}`
      ].join("\n");

      emitTrace(traceId, "request.end", { total_ms: totalMs, stop_reason: stopReason });
      lastTraceSummary = summary;

      return [answer, "", "--- TRACE OZETI ---", summary].join("\n");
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
        emitTrace(traceId, "tool.blocked", { name: call.name });
        continue;
      }

      const toolName = call.name;
      const t0 = nowMs();
      emitTrace(traceId, "tool.start", { name: toolName, args });

      let result;
      try {
        result = await runTool(toolName, args);
      } catch (e) {
        result = { ok: false, error: e?.message ?? String(e) };
      }

      const took = nowMs() - t0;
      stats.tool_calls += 1;
      stats.tool_by_name[toolName] += 1;
      stats.tool_latency_ms[toolName] += took;

      const safe = (typeof result === "string")
        ? result.slice(0, MAX_TOOL_OUTPUT_CHARS)
        : JSON.stringify(result).slice(0, MAX_TOOL_OUTPUT_CHARS);

      outputs.push({
        type: "function_call_output",
        call_id: call.call_id,
        output: safe
      });

      emitTrace(traceId, "tool.done", { name: toolName, ms: took });
    }

    const llmT0 = nowMs();
    stats.llm_calls += 1;
    response = await askLLM({
      previous_response_id: response.id,
      input: outputs
    });
    emitTrace(traceId, "llm.done", {
      ms: nowMs() - llmT0,
      response_id: response.id,
      status: response.status ?? "unknown"
    });
  }

  stopReason = "max_iters";
  const totalMs = nowMs() - tStart;
  const summary = [
    `trace_id: ${traceId}`,
    `stop_reason: ${stopReason}`,
    `total_ms: ${totalMs}`,
    `llm_calls: ${stats.llm_calls}`,
    `tool_calls: ${stats.tool_calls}`,
    `tool_count_dns_lookup: ${stats.tool_by_name.dns_lookup}`,
    `tool_count_ping: ${stats.tool_by_name.ping}`,
    `tool_count_http_get: ${stats.tool_by_name.http_get}`,
    `tool_latency_dns_lookup_ms: ${stats.tool_latency_ms.dns_lookup}`,
    `tool_latency_ping_ms: ${stats.tool_latency_ms.ping}`,
    `tool_latency_http_get_ms: ${stats.tool_latency_ms.http_get}`
  ].join("\n");

  emitTrace(traceId, "request.end", { total_ms: totalMs, stop_reason: stopReason });
  lastTraceSummary = summary;

  return ["Stopped: max iterations reached (guardrail).", "", "--- TRACE OZETI ---", summary].join("\n");
}

createCli({
  title: "STEP 14 — Tracing & observability. (/help, Ctrl+C cikis)",
  handler: processUser
});
