/**
 * STEP 8 — Built-in tools (web_search).
 *
 * Sahne notu:
 * - "Bu step'te local tool execution yazmiyoruz."
 * - "Tool'u OpenAI hosted olarak kendi tarafinda calistiriyor."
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

function collectSources(response) {
  const seen = new Set();
  const list = [];

  for (const item of response.output ?? []) {
    if (item.type === "web_search_call") {
      for (const src of item.action?.sources ?? []) {
        const url = src?.url;
        if (!url || seen.has(url)) continue;
        seen.add(url);
        list.push({ title: src?.title ?? "Kaynak", url });
      }
    }

    if (item.type === "message") {
      for (const content of item.content ?? []) {
        for (const ann of content.annotations ?? []) {
          const url = ann?.url ?? ann?.source?.url;
          if (!url || seen.has(url)) continue;
          seen.add(url);
          list.push({ title: ann?.title ?? ann?.source?.title ?? "Kaynak", url });
        }
      }
    }
  }

  return list;
}

async function askLLM(userText) {
  return client.responses.create({
    model: "openai/gpt-oss-120b",
    input: userText,
    tools,
    tool_choice: "auto",
    max_tool_calls: 4,
    include: ["web_search_call.action.sources"],
    instructions: [
      "You are an internet diagnostic and research agent.",
      "Use built-in web_search when the question needs up-to-date web information.",
      "Do not invent sources.",
      "Answer in Turkish. Keep it concise and cite evidence when available."
    ].join("\n")
  });
}

async function processUser(userText) {
  const response = await askLLM(userText);
  const text = response.output_text ?? "";
  const searchCalls = (response.output ?? []).filter(x => x.type === "web_search_call").length;
  const sources = collectSources(response);

  const lines = [];
  lines.push(text || "(Bos yanit)");
  lines.push("");
  lines.push(`web_search_call sayisi: ${searchCalls}`);

  if (sources.length > 0) {
    lines.push("Kaynaklar:");
    for (const s of sources.slice(0, 8)) {
      lines.push(`- ${s.title}: ${s.url}`);
    }
  } else {
    lines.push("Kaynak bulunamadi (model bu turda web_search kullanmamis olabilir).");
  }

  return lines.join("\n");
}

createCli({
  title: "STEP 8 — Built-in tools (web_search). (Ctrl+C cikis)",
  handler: processUser
});
