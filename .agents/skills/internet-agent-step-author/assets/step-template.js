/**
 * STEP X — Basligi degistir.
 *
 * Egitim hedefi:
 * - Burayi tek bir net ogrenme hedefi ile degistir.
 */
import { client } from "./_openai.js";
import { createCli } from "./_cli.js";

const tools = [
  // Gerekiyorsa function tool tanimlarini buraya ekle.
];

const MAX_ITERS = 3;

async function askLLM({ input, previous_response_id }) {
  return client.responses.create({
    model: "openai/gpt-oss-120b",
    previous_response_id,
    input,
    tools,
    store: true,
    instructions: "Burayi step'e ozel talimatlarla degistir."
  });
}

async function processUser(userText) {
  let response = await askLLM({ input: userText });

  for (let iter = 1; iter <= MAX_ITERS; iter++) {
    const calls = (response.output ?? []).filter(x => x.type === "function_call");
    if (calls.length === 0) return response.output_text ?? "";

    const outputs = [];
    for (const call of calls) {
      outputs.push({
        type: "function_call_output",
        call_id: call.call_id,
        output: "Burayi gercek tool ciktisi ile degistir."
      });
    }

    response = await askLLM({
      previous_response_id: response.id,
      input: outputs
    });
  }

  return "Durduruldu: maksimum iterasyon sinirina ulasildi.";
}

createCli({
  title: "STEP X — Basligi degistir. (Cikis: Ctrl+C)",
  handler: processUser
});
