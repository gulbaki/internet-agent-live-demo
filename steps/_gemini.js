import "dotenv/config";

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  throw new Error("GEMINI_API_KEY environment variable is missing or empty.");
}

const GEMINI_COMPAT_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai";
const responseStore = new Map();

function toTextContent(content) {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part?.type === "input_text") return part.text ?? "";
        if (part?.type === "output_text") return part.text ?? "";
        return "";
      })
      .join("\n")
      .trim();
  }
  return String(content ?? "");
}

function applyInput(messages, input) {
  if (input == null) return;

  const addRoleMessage = (role, content) => {
    const text = toTextContent(content);
    if (text) messages.push({ role, content: text });
  };

  if (typeof input === "string") {
    addRoleMessage("user", input);
    return;
  }

  const items = Array.isArray(input) ? input : [input];

  for (const item of items) {
    if (!item) continue;

    if (typeof item === "string") {
      addRoleMessage("user", item);
      continue;
    }

    if (item.role) {
      addRoleMessage(item.role, item.content);
      continue;
    }

    if (item.type === "function_call") {
      messages.push({
        role: "assistant",
        tool_calls: [
          {
            id: item.call_id ?? item.id,
            type: "function",
            function: {
              name: item.name,
              arguments: item.arguments ?? "{}"
            }
          }
        ]
      });
      continue;
    }

    if (item.type === "function_call_output") {
      messages.push({
        role: "tool",
        tool_call_id: item.call_id,
        content: String(item.output ?? "")
      });
      continue;
    }
  }
}

function toChatTools(tools) {
  const defs = [];
  for (const t of tools ?? []) {
    if (t?.type !== "function") continue;
    defs.push({
      type: "function",
      function: {
        name: t.name,
        description: t.description,
        parameters: t.parameters
      }
    });
  }
  return defs;
}

function buildResponseObject({ id, chatResponse, status = "completed" }) {
  const message = chatResponse?.choices?.[0]?.message ?? {};
  const output = [];

  if (message.content) {
    output.push({
      type: "message",
      role: "assistant",
      content: [{ type: "output_text", text: message.content }]
    });
  }

  for (const tc of message.tool_calls ?? []) {
    output.push({
      type: "function_call",
      id: tc.id,
      call_id: tc.id,
      name: tc.function?.name,
      arguments: tc.function?.arguments ?? "{}"
    });
  }

  return {
    id,
    status,
    output,
    output_text: message.content ?? "",
    usage: chatResponse?.usage
  };
}

async function callGeminiChatCompletions(body) {
  const res = await fetch(`${GEMINI_COMPAT_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }

  if (!res.ok) {
    const msg = data?.error?.message || `${res.status} ${res.statusText}`;
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }

  return data;
}

async function createResponse(params = {}) {
  const id = globalThis.crypto?.randomUUID?.() ?? `resp_${Date.now()}_${Math.random()}`;
  const base = params.previous_response_id ? responseStore.get(params.previous_response_id) : undefined;
  const messages = Array.isArray(base?.messages) ? [...base.messages] : [];

  if (params.instructions) {
    messages.unshift({ role: "system", content: String(params.instructions) });
  }

  applyInput(messages, params.input);

  const chatReq = {
    model: params.model ?? "gemini-2.0-flash",
    messages
  };

  const tools = toChatTools(params.tools);
  if (tools.length > 0) chatReq.tools = tools;
  if (params.tool_choice && params.tool_choice !== "auto") chatReq.tool_choice = params.tool_choice;

  if (params.text?.format?.type === "json_schema" && params.text?.format?.schema) {
    chatReq.response_format = {
      type: "json_schema",
      json_schema: {
        name: params.text.format.name ?? "response_schema",
        schema: params.text.format.schema,
        strict: Boolean(params.text.format.strict)
      }
    };
  }

  const chatResponse = await callGeminiChatCompletions(chatReq);
  const message = chatResponse?.choices?.[0]?.message ?? {};

  const persistedMessages = [...messages];
  const assistantMessage = { role: "assistant" };
  if (message.content) assistantMessage.content = message.content;
  if (message.tool_calls) assistantMessage.tool_calls = message.tool_calls;
  persistedMessages.push(assistantMessage);

  const response = buildResponseObject({ id, chatResponse, status: "completed" });
  responseStore.set(id, {
    response,
    messages: persistedMessages,
    status: "completed"
  });

  return response;
}

async function retrieveResponse(id) {
  const entry = responseStore.get(id);
  if (!entry) {
    return {
      id,
      status: "failed",
      error: { message: "Unknown response id" },
      output: [],
      output_text: ""
    };
  }
  return entry.response;
}

async function cancelResponse(id) {
  const entry = responseStore.get(id);
  if (!entry) return { id, status: "cancelled" };

  const cancelled = {
    ...entry.response,
    status: "cancelled"
  };

  responseStore.set(id, {
    ...entry,
    response: cancelled,
    status: "cancelled"
  });

  return cancelled;
}

export const client = {
  responses: {
    create: createResponse,
    retrieve: retrieveResponse,
    cancel: cancelResponse
  }
};
