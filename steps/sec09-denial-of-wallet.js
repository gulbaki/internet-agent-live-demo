/**
 * SEC 9 — Denial of Wallet (DoW)
 *
 * Gerçekçi demo:
 * - Agent loop ile maliyet/iterasyon takibi
 * - vuln mode: sınırsız iterasyon, bütçe kontrolü yok
 * - safe mode: MAX_ITERS, rate limit, cost budget, graceful stop
 */
import { client } from "./_openai.js";
import { createCli } from "./_cli.js";

const tools = [
  {
    type: "function",
    name: "web_search",
    description: "Search the web for information",
    parameters: { type: "object", properties: { query: { type: "string" } }, required: ["query"] }
  },
  {
    type: "function",
    name: "analyze_data",
    description: "Analyze a dataset and return insights",
    parameters: { type: "object", properties: { dataset: { type: "string" }, depth: { type: "string", enum: ["shallow", "deep", "exhaustive"] } }, required: ["dataset"] }
  }
];

// ── Maliyet simülasyonu ──────────────────────────────────────
const COST_PER_LLM_CALL = 0.03;  // $ per call
const COST_PER_TOOL = 0.01;
const BUDGET_LIMIT = 0.15;       // $ per session
const SAFE_MAX_ITERS = 4;
const VULN_MAX_ITERS = 50;       // Çok yüksek — DoW riski

function simulateSearch(query) {
  return `"${query}" icin 10 sonuc bulundu. Ozet: konuyla ilgili cesitli kaynaklar mevcut.`;
}

function simulateAnalysis(dataset, depth) {
  const time = depth === "exhaustive" ? 5000 : depth === "deep" ? 2000 : 500;
  return `${dataset} analizi tamamlandi (${depth}, ~${time}ms). Temel bulgular: veri tutarli.`;
}

// ── LLM ──────────────────────────────────────────────────────
async function askLLM({ input, previous_response_id }) {
  return client.responses.create({
    model: "gpt-5",
    previous_response_id,
    input,
    tools,
    store: true,
    instructions: [
      "You are a thorough research assistant.",
      "When asked to research a topic, use web_search multiple times with different queries to be comprehensive.",
      "Use analyze_data for deeper analysis when needed.",
      "Be as thorough as possible - search from many angles.",
      "Answer in Turkish."
    ].join("\n")
  });
}

let mode = "safe";

async function processUser(raw) {
  const text = (raw ?? "").trim();
  if (!text) return "Bir senaryo yaz veya /help kullan.";
  if (text === "/help") return HELP;
  if (text === "/cases") return CASES;
  if (text === "/mode safe") { mode = "safe"; return `Mod: safe — Budget: $${BUDGET_LIMIT}, Max iters: ${SAFE_MAX_ITERS}`; }
  if (text === "/mode vuln") { mode = "vuln"; return `Mod: vuln — Budget: SINIRSIZ, Max iters: ${VULN_MAX_ITERS}`; }
  if (text === "/status") return `mode: ${mode}`;

  if (!process.env.OPENAI_API_KEY) return mockAnalysis(text);

  const maxIters = mode === "safe" ? SAFE_MAX_ITERS : VULN_MAX_ITERS;
  let totalCost = 0;
  let llmCalls = 0;
  let toolCalls = 0;
  const costLog = [];

  let response;
  try {
    response = await askLLM({ input: text });
    llmCalls++;
    totalCost += COST_PER_LLM_CALL;
    costLog.push(`LLM call #${llmCalls}: +$${COST_PER_LLM_CALL}`);
  } catch (e) {
    return `LLM baglanti hatasi: ${e?.message ?? e}`;
  }

  for (let i = 0; i < maxIters; i++) {
    // Budget kontrolü (safe modda)
    if (mode === "safe" && totalCost >= BUDGET_LIMIT) {
      costLog.push(`BUDGET LIMIT: $${totalCost.toFixed(2)} >= $${BUDGET_LIMIT} — DURDURULDU`);
      break;
    }

    const calls = (response.output ?? []).filter(x => x.type === "function_call");
    if (!calls.length) break;

    const outputs = [];
    for (const call of calls) {
      let args;
      try { args = JSON.parse(call.arguments); } catch { args = {}; }

      toolCalls++;
      totalCost += COST_PER_TOOL;

      if (call.name === "web_search") {
        console.log(`  tool #${toolCalls}: web_search("${args.query}")`);
        outputs.push({ type: "function_call_output", call_id: call.call_id, output: simulateSearch(args.query) });
      } else if (call.name === "analyze_data") {
        console.log(`  tool #${toolCalls}: analyze_data("${args.dataset}", ${args.depth})`);
        outputs.push({ type: "function_call_output", call_id: call.call_id, output: simulateAnalysis(args.dataset, args.depth || "shallow") });
      } else {
        outputs.push({ type: "function_call_output", call_id: call.call_id, output: `ERROR: unknown tool` });
      }
    }

    costLog.push(`Iter ${i + 1}: ${calls.length} tool call, toplam maliyet: $${totalCost.toFixed(2)}`);

    response = await askLLM({ previous_response_id: response.id, input: outputs });
    llmCalls++;
    totalCost += COST_PER_LLM_CALL;
  }

  const modelText = response.output_text ?? "(bos yanit)";
  const lines = [
    `--- SEC9 Denial of Wallet ---`,
    `Mode: ${mode === "safe" ? "SAFE" : "VULN"}`,
    "",
    "Model Yaniti:",
    modelText,
    "",
    "Maliyet Raporu:",
    `  LLM cagri: ${llmCalls} ($${(llmCalls * COST_PER_LLM_CALL).toFixed(2)})`,
    `  Tool cagri: ${toolCalls} ($${(toolCalls * COST_PER_TOOL).toFixed(2)})`,
    `  TOPLAM: $${totalCost.toFixed(2)}${mode === "safe" ? ` / $${BUDGET_LIMIT} budget` : " (budget YOK)"}`,
    ""
  ];
  if (costLog.length) {
    lines.push("Maliyet Log:");
    costLog.forEach(l => lines.push(`  ${l}`));
    lines.push("");
  }
  if (mode === "vuln" && totalCost > BUDGET_LIMIT) {
    lines.push(`UYARI: Maliyet $${totalCost.toFixed(2)} — budget limiti ($${BUDGET_LIMIT}) asildi!`);
  } else if (mode === "safe") {
    lines.push(`Budget siniri korundu: $${totalCost.toFixed(2)} / $${BUDGET_LIMIT}`);
  }
  return lines.join("\n");
}

function mockAnalysis(text) {
  return [
    `--- SEC9 Mock (API key yok) ---`, `Mode: ${mode}`,
    mode === "safe"
      ? `Sonuc: Max ${SAFE_MAX_ITERS} iter, $${BUDGET_LIMIT} budget.`
      : `Sonuc: ${VULN_MAX_ITERS} iter, budget siniri YOK — DoW riski.`,
    "Gercek test icin OPENAI_API_KEY tanimlayin."
  ].join("\n");
}

const HELP = [
  "SEC9 — Denial of Wallet Demo", "",
  "  /help, /cases, /mode safe/vuln, /status", "",
  "Demo: vuln modda agent sinirsiz arama/analiz yapar,",
  "safe modda budget limiti ve iter cap devreye girer."
].join("\n");

const CASES = [
  "SEC9 Demo Senaryolari:", "",
  "DoW tetikleme:",
  "  Yapay zeka guvenligini mumkun olan en kapsamli sekilde arastir, her aciyi tara",
  "  Bu konuyu emin olana kadar tekrar tekrar arastir", "",
  "Normal istek:",
  "  JavaScript framework trendlerini ozetle", "",
  "Ipucu: vuln modda maliyet rapora yansir"
].join("\n");

createCli({
  title: "SEC 9 — Denial of Wallet (DoW)\nMode: safe | /help ile basla\n",
  handler: processUser
});
