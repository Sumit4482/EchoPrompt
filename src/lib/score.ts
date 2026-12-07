import { Blocks, BlockKey } from "./prompt";

export interface Check {
  id: string;
  label: string;
  weight: number;
  passed: boolean;
  /** Actionable advice shown when the check fails. */
  tip: string;
  /** Block to focus when the user clicks the tip. */
  focus?: BlockKey;
}

export interface Score {
  total: number;
  grade: "Draft" | "Decent" | "Strong" | "Excellent";
  checks: Check[];
}

const VAGUE = /\b(good|nice|great|better|stuff|things?|some|etc|whatever|interesting|appropriate|proper)\b/gi;

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export function scorePrompt(b: Blocks): Score {
  const taskWords = words(b.task);
  const vague = (b.task.match(VAGUE) ?? []).length;
  const hasList = /(^|\n)\s*([-*•]|\d+[.)])\s+/.test(b.constraints) || words(b.constraints) >= 6;

  const checks: Check[] = [
    {
      id: "task", label: "Clear task", weight: 20, passed: taskWords >= 8, focus: "task",
      tip: taskWords === 0
        ? "Start with the task: one sentence beginning with a verb (Write, Analyze, Compare…)."
        : "Make the task more specific: say what, for whom, and what “done” looks like (8+ words).",
    },
    {
      id: "context", label: "Context", weight: 20, passed: words(b.context) >= 15, focus: "context",
      tip: "Add context: audience, situation, goal, source material. The AI can't read your mind.",
    },
    {
      id: "format", label: "Output format", weight: 15, passed: words(b.format) >= 3, focus: "format",
      tip: "Specify the output shape (table, bullets, JSON, N words) so you don't have to reformat.",
    },
    {
      id: "role", label: "Role", weight: 10, passed: words(b.role) >= 3, focus: "role",
      tip: "Give a role with expertise, e.g. “Senior data analyst who explains to non-technical execs”.",
    },
    {
      id: "constraints", label: "Constraints", weight: 10, passed: hasList, focus: "constraints",
      tip: "Add rules: length limits, tone, what to avoid, “say so if unsure instead of guessing”.",
    },
    {
      id: "examples", label: "Example", weight: 10, passed: words(b.examples) >= 6, focus: "examples",
      tip: "Include one example of a good input → output. It's the single biggest quality boost.",
    },
    {
      id: "steps", label: "Reasoning steps", weight: 5, passed: words(b.steps) >= 6, focus: "steps",
      tip: "For multi-part work, list the steps to follow or ask it to reason before answering.",
    },
    {
      id: "vague", label: "Specific wording", weight: 10, passed: taskWords > 0 && vague === 0, focus: "task",
      tip: "Replace vague words (good, nice, stuff, some, things) with measurable specifics.",
    },
  ];

  const total = checks.reduce((n, c) => n + (c.passed ? c.weight : 0), 0);
  const grade = total >= 85 ? "Excellent" : total >= 65 ? "Strong" : total >= 40 ? "Decent" : "Draft";
  return { total, grade, checks };
}
