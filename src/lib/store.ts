import { useSyncExternalStore } from "react";
import { OutputStyle, PromptDoc, blocksFrom, newDoc } from "./prompt";

/** Tiny localStorage-backed reactive store. All data stays on the user's device. */
function createStore<T>(key: string, initial: T, validate?: (v: unknown) => v is T) {
  let value: T = initial;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (!validate || validate(parsed)) value = parsed;
    }
  } catch { /* corrupted or unavailable storage → fall back to initial */ }

  const listeners = new Set<() => void>();
  const set = (next: T | ((prev: T) => T)) => {
    value = typeof next === "function" ? (next as (p: T) => T)(value) : next;
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota */ }
    listeners.forEach((l) => l());
  };
  const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };
  const get = () => value;
  const use = () => useSyncExternalStore(subscribe, get);
  return { use, get, set };
}

const isDocArray = (v: unknown): v is PromptDoc[] => Array.isArray(v);

export const library = createStore<PromptDoc[]>("echoprompt:library:v2", [], isDocArray);

/** Working copy in the builder; survives reloads so nothing is ever lost. */
export const draft = createStore<PromptDoc>("echoprompt:draft:v2", newDoc(), (v): v is PromptDoc =>
  typeof v === "object" && v !== null && "blocks" in v);

export interface AISettings {
  provider: "anthropic" | "openai" | "gemini";
  keys: Partial<Record<AISettings["provider"], string>>;
  models: Partial<Record<AISettings["provider"], string>>;
}
export const aiSettings = createStore<AISettings>(
  "echoprompt:ai:v2",
  { provider: "anthropic", keys: {}, models: {} },
  (v): v is AISettings => typeof v === "object" && v !== null && "provider" in v,
);

export const theme = createStore<"light" | "dark">(
  "echoprompt:theme",
  typeof matchMedia !== "undefined" && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
  (v): v is "light" | "dark" => v === "light" || v === "dark",
);

// ---- Library actions ----
export function saveToLibrary(doc: PromptDoc): PromptDoc {
  const saved = { ...doc, updatedAt: Date.now() };
  library.set((all) => (all.some((d) => d.id === saved.id) ? all.map((d) => (d.id === saved.id ? saved : d)) : [saved, ...all]));
  return saved;
}
export const removeFromLibrary = (id: string) => library.set((all) => all.filter((d) => d.id !== id));
export const toggleFavorite = (id: string) =>
  library.set((all) => all.map((d) => (d.id === id ? { ...d, favorite: !d.favorite } : d)));

export function duplicateInLibrary(id: string) {
  const src = library.get().find((d) => d.id === id);
  if (!src) return;
  library.set((all) => [newDoc({ ...src, id: undefined, title: `${src.title || "Untitled"} (copy)`, favorite: false }), ...all]);
}

// ---- Import / export ----
export const exportLibraryJson = () =>
  JSON.stringify({ app: "echoprompt", version: 2, prompts: library.get() }, null, 2);

/** Merge prompts from a backup file. Returns the number imported. */
export function importLibraryJson(json: string): number {
  const data = JSON.parse(json);
  const list: unknown[] = Array.isArray(data) ? data : data?.prompts;
  if (!Array.isArray(list)) throw new Error("Not an EchoPrompt backup file.");
  const incoming = list
    .filter((d): d is Partial<PromptDoc> => typeof d === "object" && d !== null && typeof (d as PromptDoc).blocks === "object")
    .map((d) => newDoc({ ...d, blocks: blocksFrom(d.blocks ?? {}), tags: Array.isArray(d.tags) ? d.tags : [], vars: d.vars ?? {} }));
  const ids = new Set(library.get().map((d) => d.id));
  const fresh = incoming.filter((d) => !ids.has(d.id));
  library.set((all) => [...fresh, ...all]);
  return fresh.length;
}

export const outputStyle = createStore<OutputStyle>("echoprompt:style", "markdown",
  (v): v is OutputStyle => v === "markdown" || v === "xml" || v === "plain");

// ---- Draft helpers ----
export const draftHasContent = (d: PromptDoc) => Object.values(d.blocks).some((v) => v.trim());

export function draftIsSaved(d: PromptDoc) {
  const s = library.get().find((x) => x.id === d.id);
  return !!s && JSON.stringify([s.title, s.blocks, s.vars, s.tags]) === JSON.stringify([d.title, d.blocks, d.vars, d.tags]);
}

/** Replace the working draft. Asks before discarding unsaved work. Resolves false if the user declined. */
export async function startDraft(next: PromptDoc, confirm: (o: { title: string; body: string; confirmLabel: string; danger: boolean }) => Promise<boolean>): Promise<boolean> {
  const cur = draft.get();
  if (draftHasContent(cur) && !draftIsSaved(cur) &&
      !(await confirm({ title: "Replace your unsaved draft?", body: "Your current draft isn't saved to the library. Starting something new will discard it.", confirmLabel: "Discard and continue", danger: true }))) {
    return false;
  }
  draft.set(next);
  return true;
}
