import { FormEvent, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import clsx from "clsx";
import { CATEGORIES, TEMPLATES } from "@/data/templates";
import { BLOCKS, extractVariables, newDoc } from "@/lib/prompt";
import { scorePrompt } from "@/lib/score";
import { startDraft } from "@/lib/store";
import HeroDemo from "@/components/HeroDemo";
import { spotlight, useConfirm } from "@/components/ui";

const HUE: Record<string, number> = { Writing: 40, Work: 255, Coding: 165, DevOps: 215, Learning: 95, Career: 335, Thinking: 290 };
const dot = (c: string) => ({ background: `oklch(0.7 0.13 ${HUE[c] ?? 40})` });

export default function Home() {
  const nav = useNavigate();
  const confirm = useConfirm();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("All");
  const [idea, setIdea] = useState("");

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return TEMPLATES.filter((t) =>
      (cat === "All" || t.category === cat) &&
      (!needle || `${t.title} ${t.description} ${t.category}`.toLowerCase().includes(needle)));
  }, [q, cat]);

  const start = async (e: FormEvent) => {
    e.preventDefault();
    if (idea.trim()) nav(`/build?idea=${encodeURIComponent(idea.trim())}`);
    else if (await startDraft(newDoc(), confirm)) nav("/build");
  };

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line/70">
        <div className="grid-bg pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-14 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-20">
          <div>
            <div className="eyebrow mb-5 animate-fade-up">Prompt workbench</div>
            <h1 className="animate-fade-up text-[clamp(3rem,7vw,5.25rem)] leading-[0.98]" style={{ animationDelay: "60ms" }}>
              Prompts that work <em className="text-accent">the first time.</em>
            </h1>
            <p className="mt-6 max-w-md animate-fade-up text-[15px] leading-relaxed text-dim sm:text-base" style={{ animationDelay: "120ms" }}>
              Start from an expert template or describe your goal. Fill the blanks, see exactly what's missing, then copy into ChatGPT, Claude or Gemini.
            </p>
            <form onSubmit={start} className="mt-8 flex max-w-md animate-fade-up gap-2" style={{ animationDelay: "180ms" }}>
              <input className="field !h-11 !rounded-xl !text-sm" value={idea} onChange={(e) => setIdea(e.target.value)}
                placeholder="What do you need? e.g. a cold email" aria-label="What do you need help with?" />
              <button className="btn-accent !h-11 shrink-0 !rounded-xl !px-5" type="submit">Start<ArrowRight size={15} /></button>
            </form>
            <div className="mt-5 flex animate-fade-up flex-wrap gap-x-5 gap-y-1 text-xs text-dim" style={{ animationDelay: "240ms" }}>
              <span>Free</span><span>No account</span><span>Works offline</span><span>Stays on your device</span>
            </div>
          </div>
          <div className="animate-fade-up" style={{ animationDelay: "200ms" }}><HeroDemo /></div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16" id="templates">
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="eyebrow mb-2">{TEMPLATES.length} templates</div>
            <h2 className="text-4xl">Start from something good</h2>
          </div>
          <div className="relative sm:w-72">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-dim" />
            <input className="field pl-9" placeholder="Filter templates…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter templates" />
          </div>
        </div>
        <div className="mb-8 flex flex-wrap gap-1.5">
          {["All", ...CATEGORIES].map((c) => (
            <button key={c} onClick={() => setCat(c)}
              className={clsx("inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] transition-all duration-200",
                cat === c ? "border-ink bg-ink text-bg" : "border-line text-dim hover:border-dim/50 hover:text-ink")}>
              {c !== "All" && <span className="h-1.5 w-1.5 rounded-full" style={dot(c)} />}{c}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <div className="card p-12 text-center text-sm text-dim">Nothing matches “{q}”. <button className="text-accent underline underline-offset-2" onClick={() => { setQ(""); setCat("All"); }}>Clear filters</button></div>
        ) : (
          <div key={`${cat}|${q}`} className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((t, i) => {
              const present = BLOCKS.map((b) => !!t.blocks[b.key].trim());
              return (
                <button key={t.id} onClick={() => nav(`/build?t=${t.id}`)} onMouseMove={spotlight} style={{ "--i": Math.min(i, 12) } as React.CSSProperties}
                  className="card spot group flex flex-col p-5 text-left transition duration-300 ease-out hover:-translate-y-0.5 hover:border-dim/40 hover:shadow-[var(--shadow-lg)]">
                  <span className="mb-3 flex items-center gap-2 text-xs text-dim"><span className="h-1.5 w-1.5 rounded-full" style={dot(t.category)} />{t.category}</span>
                  <span className="text-[26px] leading-[1.1]">{t.title}</span>
                  <span className="mt-2 flex-1 text-[13px] leading-relaxed text-dim">{t.description}</span>
                  <span className="mt-5 flex items-center justify-between border-t border-line pt-3.5 text-xs text-dim">
                    <span className="flex items-center gap-3">
                      <span className="flex items-end gap-[3px]" title={BLOCKS.filter((_, k) => present[k]).map((b) => b.label).join(" · ")}>
                        {present.map((p, k) => <span key={k} className={clsx("h-3 w-[3px] rounded-full", p ? "bg-ink/70" : "bg-line")} />)}
                      </span>
                      {extractVariables(t.blocks).length} blanks
                    </span>
                    <span className="flex items-center gap-1 tabular-nums">{scorePrompt(t.blocks).total}<span className="text-dim/60">/100</span>
                      <ArrowRight size={13} className="ml-1 -translate-x-1 opacity-0 transition duration-300 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <section className="border-t border-line/70">
        <div className="mx-auto grid max-w-6xl gap-px px-4 py-16 sm:grid-cols-3">
          {[
            ["01", "Fill the blanks", "Templates ship with the role, context, rules and output format that make prompts work."],
            ["02", "Watch the score", "A live checklist spots what's missing and names the single next thing to add."],
            ["03", "Copy or open", "Markdown, XML or plain. Copy it, or open it straight in ChatGPT or Claude."],
          ].map(([n, h, p]) => (
            <div key={n} className="sm:px-6 sm:first:pl-0 sm:[&:not(:first-child)]:border-l sm:[&:not(:first-child)]:border-line">
              <div className="eyebrow mb-3 text-accent">{n}</div>
              <h3 className="text-2xl">{h}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-dim">{p}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
