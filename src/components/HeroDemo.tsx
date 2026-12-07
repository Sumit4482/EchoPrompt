import { useEffect, useMemo, useState } from "react";
import { BLOCKS, Blocks, blocksFrom } from "@/lib/prompt";
import { scorePrompt } from "@/lib/score";
import { ScoreRing } from "./ScorePanel";

/** Cumulative edits that turn a weak prompt into a strong one. Scored with the real scoring engine. */
const STEPS: { note: string; apply: Partial<Blocks> }[] = [
  { note: "A typical first attempt", apply: { task: "write some good stuff about my delay" } },
  { note: "Say exactly what you want", apply: { task: "Write a short email to my manager explaining I'll be 30 minutes late to Monday's planning meeting" } },
  { note: "Give it a role", apply: { role: "Executive assistant who writes calm, professional notes" } },
  { note: "Add context it can't guess", apply: { context: "My manager is travelling and values brevity. This is my first time late this quarter and I want to keep her trust." } },
  { note: "Set the rules", apply: { constraints: "- Under 70 words\n- No excuses, no over-apologising" } },
  { note: "Define the output", apply: { format: "Subject line, then the body in plain text" } },
  { note: "Show an example", apply: { examples: "Subject: Running 30 min late\nHi Sam, I'll join at 10:30…" } },
];
const HOLD = 3200, STEP_MS = 1500;

export default function HeroDemo() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setStep((s) => (s + 1) % STEPS.length), step === STEPS.length - 1 ? HOLD : STEP_MS);
    return () => clearTimeout(t);
  }, [step]);

  const blocks = useMemo(() => {
    let b = blocksFrom({});
    for (let i = 0; i <= step; i++) b = { ...b, ...STEPS[i].apply };
    return b;
  }, [step]);
  const score = scorePrompt(blocks);

  return (
    <div className="card relative overflow-hidden shadow-[var(--shadow-lg)]" aria-hidden>
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <div>
          <div className="eyebrow">Live preview</div>
          <div key={step} className="mt-0.5 animate-fade-in text-sm font-medium">{STEPS[step].note}</div>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="text-right"><div className="eyebrow">Strength</div><div className="text-xs text-dim">{score.grade}</div></div>
          <ScoreRing value={score.total} size={50} />
        </div>
      </div>
      <div className="h-[330px] space-y-3 overflow-hidden px-5 py-4 font-mono text-[12.5px] leading-relaxed">
        {BLOCKS.filter((b) => blocks[b.key]).map((b) => (
          <div key={b.key === "task" ? `task-${step > 0 ? 1 : 0}` : b.key} className="animate-fade-up">
            <div className="mb-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-accent">{b.label}</div>
            <div className={b.key === "task" && step === 0 ? "text-dim" : "text-ink"}>{blocks[b.key]}</div>
          </div>
        ))}
        <span className="inline-block h-4 w-[7px] translate-y-0.5 animate-caret bg-accent" />
      </div>
      <div className="flex gap-1 border-t border-line px-5 py-3">
        {STEPS.map((_, i) => (
          <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-sunken">
            <span className="block h-full rounded-full bg-accent transition-transform duration-500 ease-out" style={{ transform: `scaleX(${i <= step ? 1 : 0})`, transformOrigin: "left" }} />
          </span>
        ))}
      </div>
    </div>
  );
}
