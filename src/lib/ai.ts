import { BLOCKS, Blocks, blocksFrom } from "./prompt";
import type { AISettings } from "./store";

export const PROVIDERS: Record<AISettings["provider"], { label: string; defaultModel: string; keyUrl: string }> = {
  anthropic: { label: "Anthropic (Claude)", defaultModel: "claude-haiku-5-5", keyUrl: "https://console.anthropic.com/settings/keys" },
  openai: { label: "OpenAI", defaultModel: "gpt-4o-mini", keyUrl: "https://platform.openai.com/api-keys" },
  gemini: { label: "Google (Gemini)", defaultModel: "gemini-3.8-flash", keyUrl: "https://aistudio.google.com/apikey" },
};

const SYSTEM = `You are an expert prompt engineer. You turn rough ideas and weak prompts into excellent, reusable prompts.
Return ONLY a JSON object with these string keys: ${BLOCKS.map((b) => b.key).join(", ")}.
Rules:
- "task": one or two precise sentences starting with a verb.
- "role": a specific expert persona, one line.
- "context": background the model needs. Use {{variable_name}} placeholders (snake_case) for anything the user must supply each time (e.g. {{topic}}, {{audience}}).
- "steps": numbered reasoning/work steps, only if the task is multi-part; otherwise "".
- "examples": one short input→output example only if it would clearly help; otherwise "".
- "constraints": a short bullet list (use "- ").
- "format": the exact shape of the output.
- Preserve any {{variables}} that already exist. Never invent facts about the user. Use "" for blocks that don't help.
No markdown fences, no commentary.`;

export interface ImproveInput { idea?: string; blocks?: Blocks }

export class AIError extends Error {}

export async function generateBlocks(settings: AISettings, input: ImproveInput, signal?: AbortSignal): Promise<Blocks> {
  const { provider } = settings;
  const key = settings.keys[provider]?.trim();
  if (!key) throw new AIError("Add an API key first (Settings → AI).");
  const model = settings.models[provider]?.trim() || PROVIDERS[provider].defaultModel;

  const user = input.idea
    ? `Create a prompt for this idea:\n\n${input.idea}`
    : `Improve this prompt. Keep the intent, fix weaknesses, fill missing blocks.\n\n${JSON.stringify(input.blocks)}`;

  let text: string;
  try {
    text = await call(provider, key, model, user, signal);
  } catch (e) {
    if (e instanceof AIError) throw e;
    if ((e as Error).name === "AbortError") throw e;
    throw new AIError("Network error. Check your connection and API key.");
  }
  return parseBlocks(text);
}

export function parseBlocks(text: string): Blocks {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) throw new AIError("The model didn't return usable JSON. Try again.");
  let obj: Record<string, unknown>;
  try { obj = JSON.parse(cleaned.slice(start, end + 1)); } catch { throw new AIError("The model returned malformed JSON. Try again."); }
  const out: Partial<Blocks> = {};
  for (const { key } of BLOCKS) {
    const v = obj[key];
    out[key] = typeof v === "string" ? v.trim() : Array.isArray(v) ? v.join("\n") : "";
  }
  return blocksFrom(out);
}

async function call(provider: AISettings["provider"], key: string, model: string, user: string, signal?: AbortSignal): Promise<string> {
  if (provider === "anthropic") {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST", signal,
      headers: {
        "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({ model, max_tokens: 2000, system: SYSTEM, messages: [{ role: "user", content: user }] }),
    });
    const j = await json(r);
    return (j.content ?? []).map((c: { text?: string }) => c.text ?? "").join("");
  }
  if (provider === "openai") {
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST", signal,
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model, response_format: { type: "json_object" },
        messages: [{ role: "system", content: SYSTEM }, { role: "user", content: user }],
      }),
    });
    const j = await json(r);
    return j.choices?.[0]?.message?.content ?? "";
  }
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST", signal,
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: { responseMimeType: "application/json" },
    }),
  });
  const j = await json(r);
  return (j.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("");
}

async function json(r: Response) {
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = j?.error?.message ?? j?.error ?? `Request failed (${r.status})`;
    throw new AIError(r.status === 401 || r.status === 403 ? "API key rejected. Check it in Settings → AI." : String(msg));
  }
  return j;
}
