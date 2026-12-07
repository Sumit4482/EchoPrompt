import { BLOCKS, Blocks, PromptDoc, blocksFrom } from "./prompt";

interface Shared { t: string; b: Partial<Blocks>; v?: Record<string, string> }

const toB64Url = (s: string) => {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((x) => (bin += String.fromCharCode(x)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const fromB64Url = (s: string) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

/** Encode a prompt (without variable values by default) into a URL-safe string. */
export function encodeShare(doc: Pick<PromptDoc, "title" | "blocks" | "vars">): string {
  const b: Partial<Blocks> = {};
  for (const { key } of BLOCKS) if (doc.blocks[key].trim()) b[key] = doc.blocks[key];
  const payload: Shared = { t: doc.title, b };
  return toB64Url(JSON.stringify(payload));
}

export function decodeShare(encoded: string): { title: string; blocks: Blocks } | null {
  try {
    const p = JSON.parse(fromB64Url(encoded)) as Shared;
    if (typeof p !== "object" || p === null || typeof p.b !== "object" || p.b === null) return null;
    const clean: Partial<Blocks> = {};
    for (const { key } of BLOCKS) if (typeof p.b[key] === "string") clean[key] = p.b[key];
    return { title: typeof p.t === "string" ? p.t : "", blocks: blocksFrom(clean) };
  } catch {
    return null;
  }
}

export const shareUrl = (doc: Pick<PromptDoc, "title" | "blocks" | "vars">) =>
  `${location.origin}/build?s=${encodeShare(doc)}`;
