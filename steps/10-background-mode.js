/**
 * STEP 9 — Background mode.
 *
 * Sahne notu:
 * - Uzun surecek cevaplari background modda calistir.
 * - Job id ile durum sorgula, bekle veya iptal et.
 */
import { client } from "./_openai.js";
import { createCli } from "./_cli.js";

const tools = [
  {
    type: "web_search",
    user_location: {
      type: "approximate",
      country: "TR",
      city: "Istanbul",
      region: "Istanbul",
      timezone: "Europe/Istanbul"
    }
  }
];

const TERMINAL_STATUSES = new Set(["completed", "failed", "cancelled", "incomplete"]);
const POLL_INTERVAL_MS = 1500;
const MAX_POLLS = 30;

let lastJobId;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function summarizeResponse(resp) {
  const status = resp?.status ?? "unknown";
  const id = resp?.id ?? "unknown";
  const lines = [`job_id: ${id}`, `status: ${status}`];

  if (status === "completed") {
    lines.push("");
    lines.push(resp.output_text ?? "(Bos yanit)");
    return lines.join("\n");
  }

  if (status === "failed" && resp?.error) {
    lines.push(`error: ${resp.error.message ?? JSON.stringify(resp.error)}`);
    return lines.join("\n");
  }

  if (status === "incomplete" && resp?.incomplete_details) {
    lines.push(`incomplete_details: ${JSON.stringify(resp.incomplete_details)}`);
    return lines.join("\n");
  }

  if (status === "cancelled") {
    lines.push("Job iptal edildi.");
    return lines.join("\n");
  }

  const preview = String(resp?.output_text ?? "").slice(0, 300);
  if (preview) lines.push(`output_preview: ${preview}`);

  return lines.join("\n");
}

async function pollJob(jobId, initialResponse) {
  let resp = initialResponse;

  for (let i = 0; i < MAX_POLLS; i++) {
    const status = resp?.status ?? "queued";
    if (TERMINAL_STATUSES.has(status)) {
      return summarizeResponse(resp);
    }

    await sleep(POLL_INTERVAL_MS);
    resp = await client.responses.retrieve(jobId);
  }

  return [
    `job_id: ${jobId}`,
    "status: timeout",
    "Uzun suruyor olabilir. /status <job_id> veya /wait <job_id> ile devam et."
  ].join("\n");
}

function parseCmdArg(text) {
  const [, arg] = text.trim().split(/\s+/, 2);
  return arg;
}

async function startBackgroundJob(prompt) {
  const created = await client.responses.create({
    model: "openai/gpt-oss-120b",
    input: prompt,
    tools,
    tool_choice: "auto",
    max_tool_calls: 4,
    background: true,
    instructions: [
      "You are an internet research assistant.",
      "Use web_search for up-to-date information when needed.",
      "Provide concise Turkish answers with evidence."
    ].join("\n")
  });

  lastJobId = created.id;
  return pollJob(created.id, created);
}

async function processUser(userText) {
  const text = userText.trim();
  if (!text) return "Bos girdi.";

  if (text === "/help") {
    return [
      "Komutlar:",
      "- normal metin: background job baslatir",
      "- /status [job_id]: son veya verilen job durumunu getirir",
      "- /wait [job_id]: job bitene kadar poll eder",
      "- /cancel [job_id]: background job'i iptal eder",
      "- /reset: son job referansini siler"
    ].join("\n");
  }

  if (text === "/reset") {
    lastJobId = undefined;
    return "State sifirlandi. Son job referansi temizlendi.";
  }

  if (text.startsWith("/status")) {
    const id = parseCmdArg(text) ?? lastJobId;
    if (!id) return "Job id yok. Once bir job baslat.";

    const resp = await client.responses.retrieve(id);
    lastJobId = id;
    return summarizeResponse(resp);
  }

  if (text.startsWith("/wait")) {
    const id = parseCmdArg(text) ?? lastJobId;
    if (!id) return "Job id yok. Once bir job baslat.";

    const resp = await client.responses.retrieve(id);
    lastJobId = id;
    return pollJob(id, resp);
  }

  if (text.startsWith("/cancel")) {
    const id = parseCmdArg(text) ?? lastJobId;
    if (!id) return "Job id yok. Once bir job baslat.";

    await client.responses.cancel(id);
    return `Iptal istendi: ${id}. /status ${id} ile kontrol et.`;
  }

  return startBackgroundJob(text);
}

createCli({
  title: "STEP 9 — Background mode. (/help, Ctrl+C cikis)",
  handler: processUser
});
