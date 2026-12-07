import { describe, expect, it } from "vitest";
import { CATEGORIES, TEMPLATES } from "./templates";
import { extractVariables } from "@/lib/prompt";
import { scorePrompt } from "@/lib/score";

describe("template catalog", () => {
  it("has unique ids", () => {
    const ids = TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("uses only known categories", () => {
    for (const t of TEMPLATES) expect(CATEGORIES).toContain(t.category);
  });
  it.each(TEMPLATES.map((t) => [t.id, t] as const))("%s meets the quality bar", (_id, t) => {
    expect(t.title.length).toBeGreaterThan(3);
    expect(t.description.length).toBeGreaterThan(10);
    expect(t.blocks.task.trim()).not.toBe("");
    expect(scorePrompt(t.blocks).total).toBeGreaterThanOrEqual(65);
    // braces must be balanced so variables are not silently broken
    const open = (JSON.stringify(t.blocks).match(/\{\{/g) ?? []).length;
    const close = (JSON.stringify(t.blocks).match(/\}\}/g) ?? []).length;
    expect(open).toBe(close);
    expect(extractVariables(t.blocks).length).toBeGreaterThan(0);
  });
});
