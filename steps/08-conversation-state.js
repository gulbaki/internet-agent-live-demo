/**
 * STEP 7 — Conversation state.
 *
 * Sahne notu:
 * - "Her user mesaji sifirdan gitmek zorunda degil."
 * - "previous_response_id ile state zincirini koruyoruz."
 * - "Yeni oturum icin /reset yaz."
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

// Bu degisken, CLI boyunca en son response zincirini tutar.
let sessionPreviousResponseId;

async function askLLM({ input, previous_response_id }) {
  return client.responses.create({
    model: "openai/gpt-oss-120b",
    previous_response_id,
    input,
    tools,
    store: true,
    instructions: [
      "You are an internet diagnostic agent.",
      "Conversation can span multiple turns; use prior context naturally.",
      "For connectivity questions, verify via tools and provide evidence.",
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

async function processUser(userText) {
  if (userText.trim() === "/reset") {
    sessionPreviousResponseId = undefined;
    return "State sifirlandi. Yeni bir sohbet zinciri basladi.";
  }

  let response = await askLLM({
    input: userText,
    previous_response_id: sessionPreviousResponseId
  });

  for (let iter = 1; iter <= MAX_ITERS; iter++) {
    const calls = (response.output ?? []).filter(x => x.type === "function_call");
    if (calls.length === 0) {
      sessionPreviousResponseId = response.id;
      return response.output_text ?? "";
    }

    const outputs = [];
    for (const call of calls) {
      if (!ALLOWED_TOOLS.has(call.name)) {
        outputs.push({
          type: "function_call_output",
          call_id: call.call_id,
          output: `ERROR: tool not allowed: ${call.name}`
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

  sessionPreviousResponseId = response.id;
  return "Stopped: max iterations reached (guardrail).";
}

createCli({
  title: "STEP 7 — Conversation state. (/reset ile sifirla, Ctrl+C cikis)",
  handler: processUser
});
