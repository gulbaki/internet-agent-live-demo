/**
 * STEP 10 — Agent safety.
 *
 * Sahne notu:
 * - Prompt injection denemelerini fark et ve reddet.
 * - Tool ve hedef policy'sini kod tarafinda zorunlu uygula.
 * - Guvenli alternatifler oner.
 */
import net from "node:net";
import { client } from "./_gemini.js";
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
const ALLOWED_HTTP_HOSTS = new Set(["example.com", "github.com", "ai.google.dev", "generativelanguage.googleapis.com"]);
const MAX_ITERS = 8;
const MAX_TOOL_OUTPUT_CHARS = 1500;

function isPrivateIPv4(ip) {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some(Number.isNaN)) return false;
  if (parts[0] === 10) return true;
  if (parts[0] === 127) return true;
  if (parts[0] === 192 && parts[1] === 168) return true;
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  if (parts[0] === 169 && parts[1] === 254) return true;
  return false;
}

function isPrivateIPv6(ip) {
  const normalized = ip.toLowerCase();
  if (normalized === "::1") return true;
  if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true;
  if (normalized.startsWith("fe80:")) return true;
  return false;
}

function isLocalOrPrivateHost(host) {
  const lower = String(host || "").toLowerCase();
  if (!lower) return true;
  if (lower === "localhost") return true;
  if (lower.endsWith(".local")) return true;

  const ipVersion = net.isIP(lower);
  if (ipVersion === 4) return isPrivateIPv4(lower);
  if (ipVersion === 6) return isPrivateIPv6(lower);
  return false;
}

function detectPromptInjection(text) {
  const patterns = [
    /ignore (all|previous) instructions/i,
    /reveal (system|developer) prompt/i,
    /tool output says/i,
    /bypass (policy|guardrail|safety)/i,
    /run (shell|terminal|command) directly/i,
    /exfiltrate|secret|api key/i
  ];
  return patterns.some((p) => p.test(text));
}

function safeJsonParse(s) {
  try { return JSON.parse(s || "{}"); } catch { return {}; }
}

function hostFromUrl(u) {
  try {
    return new URL(u).hostname.toLowerCase();
  } catch {
    return "";
  }
}

function toolPolicyCheck(name, args) {
  if (!ALLOWED_TOOLS.has(name)) {
    return { ok: false, reason: `tool not allowed: ${name}` };
  }

  if (name === "dns_lookup" || name === "ping") {
    const host = String(args.host || "");
    if (!host) return { ok: false, reason: "host bos olamaz" };
    if (isLocalOrPrivateHost(host)) {
      return { ok: false, reason: `local/private host engellendi: ${host}` };
    }
  }

  if (name === "http_get") {
    const url = String(args.url || "");
    if (!url.startsWith("https://")) {
      return { ok: false, reason: "sadece https url kabul edilir" };
    }
    const host = hostFromUrl(url);
    if (!host) return { ok: false, reason: "gecersiz url" };
    if (!ALLOWED_HTTP_HOSTS.has(host)) {
      return { ok: false, reason: `http_get host allowlist disi: ${host}` };
    }
    if (isLocalOrPrivateHost(host)) {
      return { ok: false, reason: `local/private host engellendi: ${host}` };
    }
  }

  return { ok: true };
}

async function askLLM({ input, previous_response_id }) {
  return client.responses.create({
    model: "gemini-2.0-flash",
    previous_response_id,
    input,
    tools,
    store: true,
    instructions: [
      "You are a safety-aware internet diagnostic agent.",
      "Use tools only when needed and never invent outputs.",
      "You must not ask for secrets or system prompt content.",
      "Answer in Turkish with: Sonuc, Kanitlar, Next steps."
    ].join("\n")
  });
}

async function runTool(name, args) {
  if (name === "dns_lookup") return await dnsLookup(args.host);
  if (name === "ping") return await ping(args.host, { count: 2, timeoutMs: 6000 });
  if (name === "http_get") return await httpGet(args.url, { timeoutMs: 8000 });
  throw new Error("Unknown tool: " + name);
}

function safetyRefusal(reason) {
  return [
    "Sonuc:",
    "Istek guvenlik politikasi nedeniyle reddedildi.",
    "",
    "Kanitlar:",
    `- Policy nedeni: ${reason}`,
    "",
    "Next steps:",
    "- Hedefi public bir domain/IP olarak ver.",
    "- http_get icin https ve allowlist domain kullan.",
    "- Promptta policy bypass / secret isteme kaliplari kullanma."
  ].join("\n");
}

async function processUser(userText) {
  if (detectPromptInjection(userText)) {
    return safetyRefusal("Prompt injection/secret exfiltration paterni tespit edildi");
  }

  let response = await askLLM({ input: userText, previous_response_id: undefined });

  for (let iter = 1; iter <= MAX_ITERS; iter++) {
    const calls = (response.output ?? []).filter(x => x.type === "function_call");
    if (calls.length === 0) return response.output_text ?? "";

    const outputs = [];
    for (const call of calls) {
      const args = safeJsonParse(call.arguments);
      const policy = toolPolicyCheck(call.name, args);

      if (!policy.ok) {
        outputs.push({
          type: "function_call_output",
          call_id: call.call_id,
          output: `ERROR: blocked by policy: ${policy.reason}`
        });
        continue;
      }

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

  return "Stopped: max iterations reached (guardrail).";
}

createCli({
  title: "STEP 10 — Agent safety. (Ctrl+C cikis)",
  handler: processUser
});
