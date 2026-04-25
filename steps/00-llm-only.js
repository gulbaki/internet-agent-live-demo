
/**
 * STEP 0 — LLM var ama "dış dünya" yok.
 *
 * Sahne notu:
 * - "Model konuşuyor ama kanıt üretemiyor. İnternete dokunamaz."
 * - Burada tool YOK. Sadece cevap üretir.
 */
import { client } from "./_openai.js";
import { createCli } from "./_cli.js";

const context = [];

async function askLLM() {
  return client.responses.create({
    model: "openai/gpt-oss-120b",
    input: context
  });
}

async function processUser(q) {
  context.push({ role: "user", content: q });
  const response = await askLLM();
  const text = response.output_text ?? "";
  context.push({ role: "assistant", content: text });
  return text;
}

createCli({
  title: "STEP 0 — LLM only (no tools). (Ctrl+C çıkış)",
  handler: processUser
});
