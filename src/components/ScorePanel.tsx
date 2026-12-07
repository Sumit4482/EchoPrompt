import { Check, Lightbulb } from "lucide-react";
import clsx from "clsx";
import { Score } from "@/lib/score";
import { BlockKey } from "@/lib/prompt";
import { CountUp } from "./ui";

export function ScoreRing({ value, size = 56 }: { value: number; size?: number }) {
  const sw = size >= 50 ? 4 : 3.5, r = (size - sw * 2) / 2, c = 2 * Math.PI * r;
  const tone = value >= 65 ? "text-good" : value >= 40 ? "text-warn" : "text-bad";
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`Prompt score ${value} out of 100`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={sw} className="stroke-line" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={sw} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)}
          className={clsx("stroke-current transition-[stroke-dashoffset,color] duration-700 ease-out", tone)} />
      </svg>
      <CountUp value={value} className={clsx("absolute inset-0 grid place-items-center font-mono font-medium", size >= 50 ? "text-sm" : "text-xs")} />
    </div>
  );
}

export default function ScorePanel({ score, onFocus }: { score: Score; onFocus: (k: BlockKey) => void }) {
  const next = score.checks.find((c) => !c.passed);
  return (
    <div className="card p-5">
      <div className="flex items-center gap-4">
        <ScoreRing value={score.total} size={60} />
        <div className="min-w-0">
          <div className="eyebrow">Prompt strength</div>
          <div className="text-[28px] leading-none" key={score.grade}><span className="inline-block animate-fade-in">{score.grade}</span></div>
        </div>
      </div>

      <ul className="mt-4 space-y-px">
        {score.checks.map((c) => {
          const Row = c.passed ? "li" : "button";
          return (
            <Row key={c.id} {...(c.passed ? {} : { onClick: () => c.focus && onFocus(c.focus), "aria-label": `Fix: ${c.label}` })}
              className={clsx("-mx-2 flex w-[calc(100%+1rem)] items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[13px] transition-colors",
                c.passed ? "text-ink" : "text-dim hover:bg-sunken hover:text-ink")}>
              <span className={clsx("grid h-4 w-4 shrink-0 place-items-center rounded-full border transition-colors duration-300",
                c.passed ? "border-good bg-good text-bg" : "border-line")}>
                {c.passed && <Check key="ok" size={10} strokeWidth={3} className="animate-pop" />}
              </span>
              <span className="flex-1">{c.label}</span>
              <span className="font-mono text-[11px] tabular-nums text-dim">{c.passed ? `+${c.weight}` : `${c.weight}`}</span>
            </Row>
          );
        })}
      </ul>

      <div className={clsx("reveal mt-1")} data-open={!!next}>
        <div>
          <button onClick={() => next?.focus && onFocus(next.focus)}
            className="mt-3 flex w-full items-start gap-2.5 rounded-xl bg-sunken p-3 text-left text-xs leading-relaxed text-dim transition hover:text-ink">
            <Lightbulb size={14} className="mt-0.5 shrink-0 text-accent" />
            <span><strong className="font-medium text-ink">Next: </strong>{next?.tip}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
