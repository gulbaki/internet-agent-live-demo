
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
    model: "gpt-5",
    input: context
  });
}

// internetim var mı onu kontrol edıyor
// pıng bır fonksıyon olusturacam ve sana tanıtacagım bana bu sefer ınternettın 
// pıng bır fonksıyon var 
async function processUser(q) {
  context.push({ role: "user", content: q }); // selam
  const response = await askLLM();
  const text = response.output_text ?? "";
  context.push({ role: "assistant", content: text });
  return text;
}

createCli({
  title: "STEP 0 — LLM only (no tools). (Ctrl+C çıkış)",
  handler: processUser
});

