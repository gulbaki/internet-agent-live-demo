import { client } from "./_openai.js";
import { createCli } from "./_cli.js";
import { ping } from "./_tools.js";

const tools = [
  {
    type: "function",
    name: "ping",
    description: "ping some host on the internet",
    parameters: {
      type: "object",
      properties: { host: { type: "string" } },
      required: ["host"]
    }
  }
];

const MAX_ITERS = 1;
const MAX_TOOL_OUTPUT_CHARS = 1200;

async function askLLM({ input, previous_response_id }) {
  return client.responses.create({
    model: "openai/gpt-oss-120b",
    previous_response_id,
    input,
    tools,
    store: true,
    instructions: [
      "You are an internet diagnostic agent.",
      "If user asks N times, you may call ping multiple times.",
      "Never invent tool outputs."
    ].join("\n")
  });
}

function safeJsonParse(s) {
  try { return JSON.parse(s || "{}"); } catch { return {}; }
}

async function processUser(userText) {
  let response = await askLLM({ input: userText });

  for (let iter = 1; iter <= MAX_ITERS; iter++) {
    const calls = (response.output ?? []).filter(x => x.type === "function_call");

    // Tool çağrısı yoksa bitir
    if (calls.length === 0) return response.output_text ?? "";

    // Bu response içindeki TÜM tool call outputlarını üret
    const outputs = [];
    for (const call of calls) {
      const args = safeJsonParse(call.arguments);

      if (call.name === "ping") {
        const host = args.host;
        console.log("tool call: ping", host);

        const result = await ping(host, { count: 1, timeoutMs: 6000 });
        const safe = String(result).slice(0, MAX_TOOL_OUTPUT_CHARS);

        outputs.push({
          type: "function_call_output",
          call_id: call.call_id,
          output: safe
        });
      } else {
        outputs.push({
          type: "function_call_output",
          call_id: call.call_id,
          output: `ERROR: unknown tool ${call.name}`
        });
      }
    }

    // Çok kritik: output’ları aynı response.id zincirine TEK SEFERDE gönder
    response = await askLLM({
      previous_response_id: response.id,
      input: outputs
    });
  }

  return "Stopped: max iterations reached.";
}

createCli({
  title: "STEP 3 — Guardrails (stable). (Ctrl+C çıkış)",
  handler: processUser
});