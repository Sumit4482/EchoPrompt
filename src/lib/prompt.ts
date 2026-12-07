export const BLOCKS = [
  { key: "role", label: "Role", hint: "Who should the AI be?", placeholder: "e.g. Senior product manager with 10 years in B2B SaaS", rows: 2 },
  { key: "task", label: "Task", hint: "What exactly do you want done?", placeholder: "e.g. Write a one-page PRD for {{feature}}", rows: 3 },
  { key: "context", label: "Context", hint: "Background the AI can't guess: audience, situation, goals.", placeholder: "e.g. Our users are warehouse managers; we ship in Q3…", rows: 4 },
  { key: "steps", label: "Steps", hint: "How to think or work through it.", placeholder: "1. Identify…\n2. Compare…\n3. Recommend…", rows: 4 },
  { key: "examples", label: "Examples", hint: "Show one good input → output. Biggest quality lever.", placeholder: "Input: …\nOutput: …", rows: 4 },
  { key: "constraints", label: "Constraints", hint: "Rules, limits, things to avoid.", placeholder: "- Max 200 words\n- No jargon\n- Don't invent facts", rows: 3 },
  { key: "format", label: "Output format", hint: "Exact shape of the answer.", placeholder: "e.g. Markdown table with columns: Option, Pros, Cons", rows: 2 },
] as const;

export type BlockKey = (typeof BLOCKS)[number]["key"];
export type Blocks = Record<BlockKey, string>;
export type OutputStyle = "markdown" | "xml" | "plain";

export interface PromptDoc {
  id: string;
  title: string;
  blocks: Blocks;
  vars: Record<string, string>;
  tags: string[];
  favorite: boolean;
  createdAt: number;
  updatedAt: number;
}

export const emptyBlocks = (): Blocks => ({
  role: "", task: "", context: "", steps: "", examples: "", constraints: "", format: "",
});

export const blocksFrom = (partial: Partial<Blocks>): Blocks => ({ ...emptyBlocks(), ...partial });

const VAR_RE = /\{\{\s*([a-zA-Z_][\w ]{0,40}?)\s*\}\}/g;

/** Unique variable names in order of first appearance across all blocks. */
export function extractVariables(blocks: Blocks): string[] {
  const seen = new Set<string>();
  for (const { key } of BLOCKS) {
    for (const m of blocks[key].matchAll(VAR_RE)) seen.add(m[1].trim());
  }
  return [...seen];
}

export function fillVariables(text: string, vars: Record<string, string>): string {
  return text.replace(VAR_RE, (whole, name: string) => {
    const v = vars[name.trim()]?.trim();
    return v ? v : whole;
  });
}

export function unfilledVariables(blocks: Blocks, vars: Record<string, string>): string[] {
  return extractVariables(blocks).filter((n) => !vars[n]?.trim());
}

const TAGS: Record<BlockKey, string> = {
  role: "role", task: "task", context: "context", steps: "steps",
  examples: "examples", constraints: "constraints", format: "output_format",
};

/** Order matters: role first, task, then supporting detail, format last. */
const ORDER: BlockKey[] = ["role", "task", "context", "steps", "examples", "constraints", "format"];

export function compile(blocks: Blocks, vars: Record<string, string>, style: OutputStyle): string {
  const parts = ORDER.map((key) => ({ key, text: fillVariables(blocks[key], vars).trim() })).filter((p) => p.text);
  if (parts.length === 0) return "";
  const label = (k: BlockKey) => BLOCKS.find((b) => b.key === k)!.label;

  switch (style) {
    case "xml":
      return parts.map((p) => `<${TAGS[p.key]}>\n${p.text}\n</${TAGS[p.key]}>`).join("\n\n");
    case "plain":
      return parts
        .map((p) => (p.key === "role" || p.key === "task" ? p.text : `${label(p.key)}:\n${p.text}`))
        .join("\n\n");
    default:
      return parts.map((p) => `## ${label(p.key)}\n${p.text}`).join("\n\n");
  }
}

/** Rough token estimate (≈4 chars/token for English). */
export const estimateTokens = (text: string) => Math.ceil(text.length / 4);

export const uid = () =>
  (globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`);

export function newDoc(partial: Partial<PromptDoc> = {}): PromptDoc {
  const now = Date.now();
  return {
    title: "", blocks: emptyBlocks(), vars: {}, tags: [], favorite: false,
    createdAt: now, updatedAt: now, ...partial,
    id: partial.id ?? uid(),
  };
}

export function deriveTitle(doc: Pick<PromptDoc, "title" | "blocks">): string {
  if (doc.title.trim()) return doc.title.trim();
  const t = doc.blocks.task.replace(/\{\{|\}\}/g, "").trim().split("\n")[0];
  if (!t) return "Untitled prompt";
  return t.length > 60 ? t.slice(0, 57) + "…" : t;
}
