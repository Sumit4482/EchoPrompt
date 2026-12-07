import { describe, expect, it } from "vitest";
import { blocksFrom, compile, deriveTitle, extractVariables, fillVariables, newDoc, unfilledVariables } from "./prompt";
import { scorePrompt } from "./score";
import { decodeShare, encodeShare } from "./share";

describe("variables", () => {
  const b = blocksFrom({ task: "Write about {{topic}} for {{ audience }}", context: "Again {{topic}}" });
  it("extracts unique names in order", () => {
    expect(extractVariables(b)).toEqual(["topic", "audience"]);
  });
  it("fills known vars, leaves unknown intact", () => {
    expect(fillVariables(b.task, { topic: "AI" })).toBe("Write about AI for {{ audience }}");
  });
  it("reports unfilled, treating blanks as unfilled", () => {
    expect(unfilledVariables(b, { topic: "AI", audience: "  " })).toEqual(["audience"]);
  });
});

describe("compile", () => {
  const b = blocksFrom({ role: "Editor", task: "Edit this", format: "Bullets" });
  it("markdown", () => {
    expect(compile(b, {}, "markdown")).toBe("## Role\nEditor\n\n## Task\nEdit this\n\n## Output format\nBullets");
  });
  it("xml", () => {
    expect(compile(b, {}, "xml")).toContain("<output_format>\nBullets\n</output_format>");
  });
  it("plain keeps role/task bare", () => {
    expect(compile(b, {}, "plain")).toBe("Editor\n\nEdit this\n\nOutput format:\nBullets");
  });
  it("empty → empty string", () => {
    expect(compile(blocksFrom({}), {}, "markdown")).toBe("");
  });
  it("substitutes variables", () => {
    expect(compile(blocksFrom({ task: "Hi {{n}}" }), { n: "Bo" }, "plain")).toBe("Hi Bo");
  });
});

describe("score", () => {
  it("empty is 0", () => expect(scorePrompt(blocksFrom({})).total).toBe(0));
  it("vague task loses specificity points", () => {
    const s = scorePrompt(blocksFrom({ task: "Write some good stuff about dogs for my blog readers" }));
    expect(s.checks.find((c) => c.id === "vague")!.passed).toBe(false);
  });
  it("complete prompt is Excellent", () => {
    const s = scorePrompt(blocksFrom({
      role: "Senior copywriter at a SaaS company",
      task: "Write a launch email announcing our new invoicing feature to existing customers",
      context: "Customers are small agencies with 5-20 staff who currently invoice in spreadsheets and lose hours every month.",
      steps: "1. Lead with the pain point\n2. Introduce the feature\n3. End with one clear call to action",
      examples: "Subject: Stop chasing invoices\nBody: Hi Sam, last month you probably spent…",
      constraints: "- Under 150 words\n- Friendly, no hype\n- One link only",
      format: "Subject line then body in plain text",
    }));
    expect(s.total).toBe(100);
    expect(s.grade).toBe("Excellent");
  });
});

describe("share + titles", () => {
  it("round-trips unicode", () => {
    const doc = newDoc({ title: "Héllo ✨", blocks: blocksFrom({ task: "Write 日本語 {{x}}" }) });
    const back = decodeShare(encodeShare(doc));
    expect(back?.title).toBe("Héllo ✨");
    expect(back?.blocks.task).toBe("Write 日本語 {{x}}");
  });
  it("rejects garbage", () => expect(decodeShare("%%%")).toBeNull());
  it("derives title from task", () => {
    expect(deriveTitle({ title: "", blocks: blocksFrom({ task: "Do {{a}} thing" }) })).toBe("Do a thing");
  });
});
