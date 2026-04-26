/**
 * STEP 1 — Tool TANIMI var ama execution yok.
 *
 * Sahne notu:
 * - "Tool = sözleşme. Model sadece 'ping çağırmak istiyorum' der."
 * - Biz tool'u ÇALIŞTIRMADIĞIMIZ için, model askıda kalır veya cevap veremez.
 */
import { client } from "./_openai.js";
import { createCli } from "./_cli.js";

const context = [];

/* ---------------- TOOL DEFINITIONS ---------------- */
/**
 * Docs: Function tools can be defined with { type:"function", name, description, parameters } in Responses API. citeturn2view0
 */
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
  }, 
    {
    type: "function",
    name: "weather",
    description: "Get weather information for a specific city.",
    parameters: {
      type: "object",
      properties: {
        city: { type: "string", description: "city name" }
      },
      required: ["city"]
    }
  }
];

/* ---------------- LLM ---------------- */
async function askLLM() {
  return client.responses.create({
    model: "gpt-5",
    input: context,
    tools
  });
}

async function processUser(q) {
  context.push({ role: "user", content: q });
  const response = await askLLM();

  // Burada önemli: model tool çağırabilir. Biz sadece gösteriyoruz.
  console.log("\nRAW OUTPUT ITEMS:");
  for (const item of response.output ?? []) {
    console.log("-", item.type, item.name ?? "", item.arguments ?? "");
  }

  // output_text boş olabilir; bu step'in mesajı bu zaten.
  const text = response.output_text ?? "(Model tool istedi; biz çalıştırmadık.)";
  context.push({ role: "assistant", content: text });
  return text;
}

createCli({
  title: "STEP 1 — Tool defined, but NOT executed. (Ctrl+C çıkış)",
  handler: processUser
});
