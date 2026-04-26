/**
 * STEP 2 — Tool execution loop.
 *
 * Sahne notu:
 * - "Agent dediğimiz şey BU while."
 * - Model tool isteyecek, biz çalıştıracağız, sonucu geri vereceğiz, tekrar soracağız.
 */
import { client } from "./_openai.js";
import { createCli } from "./_cli.js";
import { ping } from "./_tools.js";

const context = [];

/* ---------------- TOOL ---------------- */
const tools = [
  {
    type: "function",
    name: "ping",
    description: "ping some host on the internet",
    parameters: {
      type: "object",
      properties: {
        host: { type: "string", description: "hostname or IP" }
      },
      required: ["host"]
    }
  }
];

/* ---------------- LLM ---------------- */
async function askLLM() {
  return client.responses.create({
      model: "gpt-5",
   // model: "gpt-5",
    input: context,
    tools,
    // küçük bir yönlendirme: modelin kanıt üretmesini kolaylaştırır
    instructions: "You are an internet diagnostic agent. Use tools when needed, then answer with evidence."
  });
}

/* ---------------- AGENT LOOP ---------------- */
async function processUser(userText) {
  context.push({ role: "user", content: userText }); // bugun hava nasıl benım 
  let response = await askLLM();
    for (let iter = 1; iter <= MAX_ITERS; iter++) {
    let toolUsed = false;
    if (response.output?.[0]?.type === "reasoning") {
      context.push(response.output[0]);
    }
    for (const item of response.output ?? []) {
      if (item.type === "function_call") {
        const args = JSON.parse(item.arguments);
        console.log("tool call: ping", args.host);
        const result = await ping(args.host, { count: 5, timeoutMs: 8000 });
        // Tool call item'ı ve output'u input'a eklemek, Responses API için standart pattern. citeturn0search2turn0search1
        context.push(item);
        context.push({
          type: "function_call_output",
          call_id: item.call_id,
          output: result
        });
        toolUsed = true;
      }
    }

    if (!toolUsed) break;
    response = await askLLM();
  }

  const text = response.output_text ?? "";
  context.push({ role: "assistant", content: text });
  return text;
}

createCli({
  title: "STEP 2 — Tool exec loop (agent = while). (Ctrl+C çıkış)",
  handler: processUser
});
