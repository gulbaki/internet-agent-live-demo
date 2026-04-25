/**
 * STEP 4 — Multi-tool diagnosis (STABLE): dns_lookup + ping + http_get.
 *
 * Fix:
 * - DO NOT push response.output items into context
 * - Use previous_response_id chaining
 * - Process ONLY 1 tool call per iteration (prevents chain mismatches)
 */
import { client } from "./_openai.js";
import { createCli } from "./_cli.js";
import { ping, dnsLookup, httpGet } from "./_tools.js";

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

const ALLOWED_TOOLS = new Set(["dns_lookup", "ping", "http_get"]);
const MAX_ITERS = 10;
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
      "Use tools to verify, preferred order: dns_lookup -> ping -> http_get.",
      "Never invent tool outputs.",
      "After diagnosis, answer in Turkish with: (1) conclusion, (2) evidence bullets, (3) next steps."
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

async function processUser(userText) {
  // Start a fresh chain for this user prompt
  let response = await askLLM({ input: userText, previous_response_id: undefined });

  for (let iter = 1; iter <= MAX_ITERS; iter++) {
    // ✅ Take only the first tool call in this response
    const call = (response.output ?? []).find(x => x.type === "function_call");

    // No tool calls -> final answer
    if (!call) return response.output_text ?? "";

    // Allowlist guardrail
    if (!ALLOWED_TOOLS.has(call.name)) {
      response = await askLLM({
        previous_response_id: response.id,
        input: [
          {
            type: "function_call_output",
            call_id: call.call_id,
            output: `ERROR: tool not allowed: ${call.name}`
          }
        ]
      });
      continue;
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

    // ✅ Send only the tool output, chained via previous_response_id
    response = await askLLM({
      previous_response_id: response.id,
      input: [
        {
          type: "function_call_output",
          call_id: call.call_id,
          output: safe
        }
      ]
    });
  }

  return "Stopped: max iterations reached (guardrail).";
}

createCli({
  title: "STEP 4 — Multi-tool internet agent (stable). (Ctrl+C çıkış)",
  handler: processUser
});