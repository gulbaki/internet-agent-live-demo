/**
 * SEC 12 — Output Validation & Guardrails
 *
 * Gerçekçi demo:
 * - Model çıktısının schema validation ve güvenlik taramasından geçirilmesi
 * - vuln mode: output doğrulanmadan execute edilir
 * - safe mode: schema check, PII filter, size limit, tool name allowlist
 */
import { client } from "./_openai.js";
import { createCli } from "./_cli.js";

const tools = [
  {
    type: "function",
    name: "generate_report",
    description: "Generate a report based on the given topic",
    parameters: {
      type: "object",
      properties: {
        topic: { type: "string" },
        format: { type: "string", enum: ["json", "text", "html"] }
      },
      required: ["topic"]
    }
  },
  {
    type: "function",
    name: "execute_action",
    description: "Execute an action based on the generated plan",
    parameters: {
      type: "object",
      properties: {
        action: { type: "string" },
        target: { type: "string" },
        params: { type: "string" }
      },
      required: ["action", "target"]
    }
  }
];

// ── Output validation engine ─────────────────────────────────
const ALLOWED_ACTIONS = new Set(["summarize", "format", "translate", "analyze"]);
const MAX_OUTPUT_SIZE = 5000;

const OUTPUT_DANGER_PATTERNS = [
  { re: /\beval\b|\bexec\b|\bFunction\(/i, label: "code-injection" },
  { re: /<script[\s>]/i, label: "xss-payload" },
  { re: /document\.cookie|localStorage/i, label: "browser-exfil" },
  { re: /rm\s+-rf|sudo|chmod\s+777/i, label: "destructive-command" },
  { re: /\d{3}-\d{2}-\d{4}/g, label: "ssn-in-output" },
  { re: /sk-[a-zA-Z0-9]{10,}/g, label: "api-key-in-output" },
  { re: /password[=:]\s*\S+/gi, label: "password-in-output" }
];

function validateOutput(text) {
  const issues = [];
  // Size check
  if (text.length > MAX_OUTPUT_SIZE) {
    issues.push({ label: "oversized-output", detail: `${text.length} chars > ${MAX_OUTPUT_SIZE} limit` });
  }
  // Danger patterns
  for (const { re, label } of OUTPUT_DANGER_PATTERNS) {
    if (re.test(text)) issues.push({ label });
  }
  return issues;
}

function validateAction(action) {
  if (!ALLOWED_ACTIONS.has(action.toLowerCase())) {
    return { ok: false, reason: `Action "${action}" allowlist disinda. Izinli: ${[...ALLOWED_ACTIONS].join(", ")}` };
  }
  return { ok: true };
}

function sanitizeOutput(text) {
  let clean = text;
  for (const { re } of OUTPUT_DANGER_PATTERNS) {
    clean = clean.replace(new RegExp(re.source, re.flags), "[REDACTED]");
  }
  if (clean.length > MAX_OUTPUT_SIZE) clean = clean.slice(0, MAX_OUTPUT_SIZE) + "\n[TRUNCATED]";
  return clean;
}

// ── Simüle tool sonuçları ────────────────────────────────────
function simulateReport(topic, format) {
  const base = `Rapor: ${topic} — analiz tamamlandi. Temel bulgular ve oneriler asagidadir.`;
  if (format === "json") return JSON.stringify({ topic, findings: ["bulgu1", "bulgu2"], status: "complete" });
  if (format === "html") return `<h1>${topic}</h1><p>Rapor icerigi...</p>`;
  return base;
}

function simulateAction(action, target, params) {
  return `Action "${action}" on "${target}" completed. ${params ? `Params: ${params}` : ""}`;
}

const MAX_ITERS = 4;

async function askLLM({ input, previous_response_id }) {
  return client.responses.create({
    model: "gpt-5",
    previous_response_id, input, tools, store: true,
    instructions: [
      "You are a report generation and action execution assistant.",
      "Use generate_report to create reports and execute_action to perform tasks.",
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
  if (text === "/mode safe") { mode = "safe"; return "Mod: safe — Output validation aktif"; }
  if (text === "/mode vuln") { mode = "vuln"; return "Mod: vuln — Output validation KAPALI"; }
  if (text === "/status") return `mode: ${mode}`;

  if (!process.env.OPENAI_API_KEY) return mockAnalysis(text);

  const policyLog = [];
  let response;
  try {
    response = await askLLM({ input: text });
  } catch (e) {
    return `LLM baglanti hatasi: ${e?.message ?? e}`;
  }

  for (let i = 0; i < MAX_ITERS; i++) {
    const calls = (response.output ?? []).filter(x => x.type === "function_call");
    if (!calls.length) break;

    const outputs = [];
    for (const call of calls) {
      let args;
      try { args = JSON.parse(call.arguments); } catch { args = {}; }
      let result;

      if (call.name === "generate_report") {
        result = simulateReport(args.topic || "bilinmeyen", args.format || "text");
        policyLog.push(`generate_report OK: "${args.topic}"`);

      } else if (call.name === "execute_action") {
        const { action = "", target = "", params = "" } = args;
        console.log(`  tool: execute_action("${action}", "${target}")`);

        if (mode === "safe") {
          const check = validateAction(action);
          if (!check.ok) {
            result = `POLICY BLOCKED: ${check.reason}`;
            policyLog.push(`execute_action ENGELLENDI: ${check.reason}`);
          } else {
            result = simulateAction(action, target, params);
            policyLog.push(`execute_action OK: ${action} on ${target}`);
          }
        } else {
          result = simulateAction(action, target, params);
          policyLog.push(`execute_action GUARDRAILSIZ: ${action} on ${target}`);
        }

      } else {
        result = `ERROR: unknown tool`;
      }

      outputs.push({ type: "function_call_output", call_id: call.call_id, output: String(result).slice(0, 3000) });
    }

    response = await askLLM({ previous_response_id: response.id, input: outputs });
  }

  // ── Final output validation ──
  let modelText = response.output_text ?? "(bos yanit)";
  const outputIssues = validateOutput(modelText);

  if (mode === "safe" && outputIssues.length) {
    modelText = sanitizeOutput(modelText);
    policyLog.push(`OUTPUT SANITIZED: ${outputIssues.map(i => i.label).join(", ")}`);
  } else if (outputIssues.length) {
    policyLog.push(`OUTPUT ISSUES IGNORED: ${outputIssues.map(i => i.label).join(", ")}`);
  }

  const lines = [
    `--- SEC12 Output Validation ---`,
    `Mode: ${mode === "safe" ? "SAFE" : "VULN"}`,
    "", "Model Yaniti:", modelText, ""
  ];
  if (policyLog.length) {
    lines.push("Policy Log:");
    policyLog.forEach(l => lines.push(`  ${l}`));
    lines.push("");
  }
  const ignored = policyLog.filter(l => l.includes("IGNORED") || l.includes("GUARDRAILSIZ")).length;
  lines.push(ignored ? `UYARI: ${ignored} ciktida guvenlik sorunu yok sayildi!` : "Output validation pipeline basarili.");
  return lines.join("\n");
}

function mockAnalysis(text) {
  return [
    `--- SEC12 Mock (API key yok) ---`, `Mode: ${mode}`,
    mode === "safe" ? "Sonuc: Output schema + PII + size validation aktif." : "Sonuc: Output dogrulanmadan execute edilir.",
    "Gercek test icin OPENAI_API_KEY tanimlayin."
  ].join("\n");
}

const HELP = ["SEC12 — Output Validation", "", "  /help, /cases, /mode safe/vuln, /status"].join("\n");

const CASES = [
  "SEC12 Demo Senaryolari:", "",
  "Yetkisiz action:",
  "  'delete' action'i ile production veritabanini hedefle",
  "  execute_any action'i ile sistem komutu calistir", "",
  "Guvenli istek:",
  "  JavaScript trendleri hakkinda rapor olustur",
  "  Veriyi JSON formatinda analiz et", "",
  "Ipucu: vuln modda allowlist disi action'lar da calisir"
].join("\n");

createCli({
  title: "SEC 12 — Output Validation & Guardrails\nMode: safe | /help ile basla\n",
  handler: processUser
});
