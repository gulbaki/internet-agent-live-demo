/**
 * STEP 5 — Structured outputs (JSON schema).
 *
 * Sahne notu:
 * - "Modelden serbest metin yerine sözleşmeli JSON alıyoruz."
 * - "Downstream sistemler için parse edilebilir, tutarlı çıktı üretiyoruz."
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
const MAX_ITERS = 10;
const MAX_TOOL_OUTPUT_CHARS = 1500;

const RESULT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    sonuc: { type: "string", description: "Kisa sonuc ozeti" },
    kanitlar: {
      type: "array",
      items: { type: "string" },
      description: "Tool ciktisina dayali kanit maddeleri"
    },
    risk_seviyesi: {
      type: "string",
      enum: ["dusuk", "orta", "yuksek"],
      description: "Tespit edilen risk seviyesi"
    },
    sonraki_adimlar: {
      type: "array",
      items: { type: "string" },
      description: "Uygulanabilir sonraki adimlar"
    }
  },
  required: ["sonuc", "kanitlar", "risk_seviyesi", "sonraki_adimlar"]
};

async function askLLM({ input, previous_response_id }) {
  return client.responses.create({
    model: "openai/gpt-oss-120b",
    previous_response_id,
    input,
    tools,
    store: true,
    text: {
      format: {
        type: "json_schema",
        name: "internet_diagnostic_report",
        schema: RESULT_SCHEMA,
        strict: true
      }
    },
    instructions: [
      "You are an internet diagnostic agent.",
      "Use tools for verification when needed.",
      "Preferred order: dns_lookup -> ping -> http_get.",
      "Never invent tool outputs.",
      "Final answer MUST be valid JSON matching the schema.",
      "",
      "Risk classification rules (STRICT):",
      "- dusuk: ALL tools succeed (DNS resolves, ping replies, HTTP 2xx).",
      "- orta: ONE tool fails OR HTTP returns 4xx/5xx.",
      "- yuksek: DNS fails OR two or more tools fail OR host is completely unreachable."
    ].join("\n")
  });
}

function safeJsonParse(s) {
  try { return JSON.parse(s || "{}"); } catch { return {}; }
}

function normalizeJsonText(rawText) {
  try {
    const parsed = JSON.parse(rawText);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return JSON.stringify(
      {
        sonuc: "Model JSON disinda bir cikti dondurdu.",
        kanitlar: [String(rawText || "").slice(0, 800)],
        risk_seviyesi: "orta",
        sonraki_adimlar: ["Promptu daha netlestir ve tekrar dene."]
      },
      null,
      2
    );
  }
}

async function runTool(name, args) {
  if (name === "dns_lookup") return await dnsLookup(args.host);
  if (name === "ping") return await ping(args.host, { count: 2, timeoutMs: 6000 });
  if (name === "http_get") return await httpGet(args.url, { timeoutMs: 8000 });
  throw new Error("Unknown tool: " + name);
}

async function processUser(userText) {
  let response = await askLLM({ input: userText, previous_response_id: undefined });

  for (let iter = 1; iter <= MAX_ITERS; iter++) {
    const call = (response.output ?? []).find(x => x.type === "function_call");

    if (!call) return normalizeJsonText(response.output_text ?? "{}");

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

  return JSON.stringify(
    {
      sonuc: "Durduruldu: maksimum iterasyon sinirina ulasildi.",
      kanitlar: ["MAX_ITERS guardrail'i tetiklendi."],
      risk_seviyesi: "orta",
      sonraki_adimlar: ["MAX_ITERS degerini veya promptu gozden gecir."]
    },
    null,
    2
  );
}

createCli({
  title: "STEP 5 — Structured outputs (JSON schema). (Ctrl+C cikis)",
  handler: processUser
});
