import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Check, Copy, ExternalLink, Link2, Loader2, Plus, RotateCcw, Save, Sparkles, Wand2, X } from "lucide-react";
import clsx from "clsx";
import { AutoTextarea, Kbd, Segmented, copyText, humanize, useConfirm, useToast } from "@/components/ui";
import ScorePanel from "@/components/ScorePanel";
import SettingsModal from "@/components/SettingsModal";
import {
  BLOCKS, BlockKey, Blocks, OutputStyle, compile, deriveTitle, estimateTokens, extractVariables,
  newDoc, unfilledVariables,
} from "@/lib/prompt";
import { scorePrompt } from "@/lib/score";
import { aiSettings, draft, draftHasContent, library, outputStyle, saveToLibrary, startDraft } from "@/lib/store";
import { decodeShare, shareUrl } from "@/lib/share";
import { AIError, generateBlocks } from "@/lib/ai";
import { getTemplate } from "@/data/templates";

const STYLES: { id: OutputStyle; label: string; hint: string }[] = [
  { id: "markdown", label: "Markdown", hint: "Works well everywhere" },
  { id: "xml", label: "XML tags", hint: "Best for Claude and long prompts" },
  { id: "plain", label: "Plain", hint: "Minimal, conversational" },
];
const MAX_LINK_CHARS = 6000;

export default function Builder() {
  const doc = draft.use();
  const style = outputStyle.use();
  const ai = aiSettings.use();
  const saved = library.use();
  const toast = useToast();
  const confirm = useConfirm();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();

  const [open, setOpen] = useState<Set<BlockKey>>(() => new Set<BlockKey>(["task", "context", ...BLOCKS.filter((b) => draft.get().blocks[b.key].trim()).map((b) => b.key)]));
  const [busy, setBusy] = useState(false);
  const [settings, setSettings] = useState(false);
  const [idea, setIdea] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [copied, setCopied] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const handledEntry = useRef(false);
  const hasKey = !!ai.keys[ai.provider]?.trim();

  const update = useCallback((patch: Partial<typeof doc>) => draft.set((d) => ({ ...d, ...patch })), []);
  const setBlock = (k: BlockKey, v: string) => update({ blocks: { ...doc.blocks, [k]: v } });
  const showBlocksFor = (b: Blocks) => setOpen(new Set<BlockKey>(["task", "context", ...BLOCKS.filter((x) => b[x.key].trim()).map((x) => x.key)]));

  const runAI = useCallback(async (input: { idea?: string; blocks?: Blocks }) => {
    abortRef.current?.abort();
    const ctl = new AbortController();
    abortRef.current = ctl;
    setBusy(true);
    const before = draft.get();
    try {
      const blocks = await generateBlocks(aiSettings.get(), input, ctl.signal);
      draft.set((d) => ({ ...d, blocks }));
      showBlocksFor(blocks);
      toast("Prompt generated", { label: "Undo", run: () => { draft.set(before); showBlocksFor(before.blocks); } });
    } catch (e) {
      if ((e as Error).name !== "AbortError") toast(e instanceof AIError ? e.message : "Something went wrong. Try again.");
    } finally {
      if (abortRef.current === ctl) setBusy(false);
    }
  }, [toast]);

  // Entry points via URL: ?t=<template> | ?s=<shared prompt> | ?idea=<text> | ?id=<library id>
  useEffect(() => {
    const t = params.get("t"), s = params.get("s"), i = params.get("idea"), id = params.get("id");
    if (handledEntry.current || (!t && !s && !i && !id)) return;
    handledEntry.current = true;
    setParams({}, { replace: true });
    (async () => {
      if (t) {
        const tpl = getTemplate(t);
        if (tpl && (await startDraft(newDoc({ title: tpl.title, blocks: tpl.blocks }), confirm))) showBlocksFor(tpl.blocks);
      } else if (s) {
        const shared = decodeShare(s);
        if (!shared) toast("That share link is invalid or damaged.");
        else if (await startDraft(newDoc(shared), confirm)) { showBlocksFor(shared.blocks); toast("Shared prompt loaded"); }
      } else if (id) {
        const found = library.get().find((d) => d.id === id);
        if (found && (await startDraft({ ...found }, confirm))) showBlocksFor(found.blocks);
      } else if (i) {
        const blocks = { ...newDoc().blocks, task: i };
        if (!(await startDraft(newDoc({ blocks }), confirm))) return;
        showBlocksFor(blocks);
        if (aiSettings.get().keys[aiSettings.get().provider]?.trim()) runAI({ idea: i });
      }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const vars = useMemo(() => extractVariables(doc.blocks), [doc.blocks]);
  const unfilled = useMemo(() => unfilledVariables(doc.blocks, doc.vars), [doc.blocks, doc.vars]);
  const text = useMemo(() => compile(doc.blocks, doc.vars, style), [doc.blocks, doc.vars, style]);
  const score = useMemo(() => scorePrompt(doc.blocks), [doc.blocks]);
  const isSaved = saved.some((d) => d.id === doc.id && JSON.stringify([d.title, d.blocks, d.vars, d.tags]) === JSON.stringify([doc.title, doc.blocks, doc.vars, doc.tags]));
  const hasContent = draftHasContent(doc);
  const tooLong = text.length > MAX_LINK_CHARS;

  const focusBlock = (k: BlockKey) => {
    setOpen((o) => new Set(o).add(k));
    setTimeout(() => {
      const el = document.getElementById(`block-${k}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus();
    }, 50);
  };

  const copy = async () => {
    if (!text) return toast("Write a task first.");
    const ok = await copyText(text);
    if (ok) { setCopied(true); setTimeout(() => setCopied(false), 1800); }
    toast(!ok ? "Couldn't copy. Select the text manually." : unfilled.length ? `Copied. ${unfilled.length} {{variable}} still unfilled.` : "Copied. Paste it into your AI.");
  };
  const save = () => {
    if (!hasContent) return toast("Nothing to save yet.");
    const saved = saveToLibrary({ ...doc, title: deriveTitle(doc) });
    update({ id: saved.id, title: saved.title, updatedAt: saved.updatedAt });
    toast("Saved to your library");
  };
  const actions = useRef({ copy, save });
  actions.current = { copy, save };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      if (e.key === "Enter") { e.preventDefault(); actions.current.copy(); }
      else if (e.key.toLowerCase() === "s") { e.preventDefault(); actions.current.save(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  const share = async () => {
    const ok = await copyText(shareUrl(doc));
    toast(ok ? "Share link copied. Anyone with it can open this prompt." : "Couldn't copy link.");
  };
  const reset = async () => {
    if (hasContent && !isSaved && !(await confirm({ title: "Clear this draft?", body: "It isn't saved to your library yet.", confirmLabel: "Clear draft", danger: true }))) return;
    draft.set(newDoc());
    showBlocksFor(newDoc().blocks);
    setIdea("");
  };
  const addTag = (raw: string) => {
    const tags = raw.split(",").map((s) => s.trim().toLowerCase()).filter((s) => s && !doc.tags.includes(s));
    if (tags.length) update({ tags: [...doc.tags, ...tags].slice(0, 8) });
    setTagInput("");
  };

  const onIdea = () => {
    if (!idea.trim()) return;
    if (!hasKey) { setSettings(true); return; }
    runAI({ idea: idea.trim() });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-6 lg:pb-10">
      {/* Title row */}
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <input aria-label="Prompt title" value={doc.title} onChange={(e) => update({ title: e.target.value })}
          placeholder={hasContent ? deriveTitle(doc) : "Untitled prompt"}
          className="min-w-0 flex-1 border-0 bg-transparent font-display text-4xl tracking-tight placeholder:text-dim/50 focus:outline-none sm:text-5xl" />
        <span className="chip gap-1.5"><span className={clsx("h-1.5 w-1.5 rounded-full transition-colors", isSaved ? "bg-good" : hasContent ? "bg-warn" : "bg-line")} />{isSaved ? "Saved" : hasContent ? "Unsaved changes" : "New"}</span>
        <button className="btn-quiet" onClick={reset} title="Start over"><RotateCcw size={15} />New</button>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        {/* ---------- Editor ---------- */}
        <section className="space-y-4">
          <div className="card animate-fade-up p-2.5">
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Wand2 size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-dim" />
                <input className="field pl-9" value={idea} onChange={(e) => setIdea(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && onIdea()}
                  placeholder="Describe what you need in a sentence and let AI draft it…" aria-label="Describe your idea" />
              </div>
              <button className="btn-primary" onClick={onIdea} disabled={busy || !idea.trim()}>
                {busy ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
                {hasKey ? "Draft with AI" : "Set up AI"}
              </button>
            </div>
            {!hasKey && <p className="mt-2 px-1 text-xs text-dim">AI is optional. Add your own API key in one click, or just fill in the blocks below.</p>}
          </div>

          {BLOCKS.filter((b) => open.has(b.key)).map((b, n) => {
            const wc = doc.blocks[b.key].trim().split(/\s+/).filter(Boolean).length;
            return (
              <div key={b.key} className="card group animate-fade-up p-4 transition-colors duration-200 focus-within:border-dim/50 sm:p-5">
                <div className="mb-2.5 flex items-baseline gap-2">
                  <span className="font-mono text-[11px] tabular-nums text-dim/70">{String(n + 1).padStart(2, "0")}</span>
                  <label htmlFor={`block-${b.key}`} className="text-[15px] font-medium">{b.label}</label>
                  <span className="flex-1 truncate text-xs text-dim">{b.hint}</span>
                  {wc > 0 && <span className="font-mono text-[11px] tabular-nums text-dim/70">{wc}w</span>}
                  {!doc.blocks[b.key].trim() && b.key !== "task" && (
                    <button className="text-dim opacity-0 transition hover:text-ink group-focus-within:opacity-100 group-hover:opacity-100" aria-label={`Hide ${b.label}`}
                      onClick={() => setOpen((o) => { const m = new Set(o); m.delete(b.key); return m; })}><X size={14} /></button>
                  )}
                </div>
                <AutoTextarea id={`block-${b.key}`} value={doc.blocks[b.key]} minRows={b.rows} onChange={(v) => setBlock(b.key, v)}
                  placeholder={b.placeholder} className="!border-transparent !bg-sunken/60 hover:!bg-sunken focus:!bg-surface focus:!border-accent" />
                {b.key === "task" && <p className="mt-2 text-xs text-dim">Wrap reusable parts in <code className="rounded bg-sunken px-1 py-0.5 text-[11px]">{"{{double braces}}"}</code> to make fill-in blanks.</p>}
              </div>
            );
          })}

          {BLOCKS.some((b) => !open.has(b.key)) && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-dim">Add</span>
              {BLOCKS.filter((b) => !open.has(b.key)).map((b) => (
                <button key={b.key} className="chip transition duration-200 hover:border-ink hover:text-ink" onClick={() => focusBlock(b.key)}>
                  <Plus size={11} />{b.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {doc.tags.map((t) => (
              <span key={t} className="chip">#{t}
                <button aria-label={`Remove tag ${t}`} onClick={() => update({ tags: doc.tags.filter((x) => x !== t) })}><X size={11} /></button>
              </span>
            ))}
            <input className="w-32 border-0 bg-transparent text-xs placeholder:text-dim/70 focus:outline-none" placeholder="+ add tag"
              value={tagInput} onChange={(e) => (e.target.value.includes(",") ? addTag(e.target.value) : setTagInput(e.target.value))}
              onKeyDown={(e) => { if (e.key === "Enter") addTag(tagInput); }} onBlur={() => tagInput && addTag(tagInput)} />
          </div>
        </section>

        {/* ---------- Output ---------- */}
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          {vars.length > 0 && (
            <div className="card animate-fade-up p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl">Fill in the blanks</h2>
                <span className="font-mono text-[11px] tabular-nums text-dim">{vars.length - unfilled.length}/{vars.length}</span>
              </div>
              <div className="space-y-3">
                {vars.map((v) => (
                  <div key={v}>
                    <label className="mb-1 block text-xs font-medium text-dim" htmlFor={`var-${v}`}>{humanize(v)}</label>
                    <AutoTextarea id={`var-${v}`} minRows={1} value={doc.vars[v] ?? ""}
                      onChange={(val) => update({ vars: { ...doc.vars, [v]: val } })} placeholder={`Enter ${humanize(v).toLowerCase()}…`} />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-3 py-2">
              <Segmented label="Output style" value={style} onChange={(v) => outputStyle.set(v)} options={STYLES} />
              <span className="font-mono text-[11px] tabular-nums text-dim">~{estimateTokens(text).toLocaleString()} tok</span>
            </div>
            <div className="max-h-[38vh] min-h-32 overflow-auto p-4">
              {text ? <div key={style} className="animate-fade-in"><Preview text={text} /></div> : <p className="text-sm text-dim">Your finished prompt appears here as you type.</p>}
            </div>
            <div className="space-y-2 border-t border-line p-3">
              <button className="btn-accent relative w-full !py-2.5 !text-sm" onClick={copy} disabled={!text}>
                {copied ? <Check key="c" size={16} className="animate-pop" /> : <Copy key="k" size={16} />}
                {copied ? "Copied" : "Copy prompt"}
                {!copied && <span className="absolute right-3 hidden gap-0.5 opacity-70 sm:flex"><Kbd>⌘</Kbd><Kbd>↵</Kbd></span>}
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button className="btn-ghost" onClick={save} disabled={!hasContent}><Save size={15} />{isSaved ? "Saved" : "Save"}</button>
                <button className="btn-ghost" onClick={share} disabled={!hasContent}><Link2 size={15} />Share link</button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <OpenIn href={`https://chatgpt.com/?q=${encodeURIComponent(text)}`} disabled={!text || tooLong} label="ChatGPT" />
                <OpenIn href={`https://claude.ai/new?q=${encodeURIComponent(text)}`} disabled={!text || tooLong} label="Claude" />
              </div>
              {tooLong && <p className="text-xs text-dim">Prompt is too long to open via link. Copy it instead.</p>}
            </div>
          </div>

          <ScorePanel score={score} onFocus={focusBlock} />

          {hasContent && (
            <button className="btn-ghost w-full" disabled={busy || !doc.blocks.task.trim()}
              onClick={() => (hasKey ? runAI({ blocks: doc.blocks }) : setSettings(true))}>
              {busy ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
              {hasKey ? "Improve with AI" : "Improve with AI (add key)"}
            </button>
          )}
        </aside>
      </div>

      {/* Mobile sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex gap-2 border-t border-line bg-bg/95 p-3 backdrop-blur lg:hidden">
        <button className="btn-accent flex-1" onClick={copy} disabled={!text}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? "Copied" : `Copy · ${score.total}/100`}</button>
        <button className="btn-ghost" onClick={save} disabled={!hasContent} aria-label="Save"><Save size={16} /></button>
        <button className="btn-ghost" onClick={() => nav("/library")} aria-label="Library">Library</button>
      </div>
      <SettingsModal open={settings} onClose={() => setSettings(false)} />
    </div>
  );
}

function OpenIn({ href, disabled, label }: { href: string; disabled: boolean; label: string }) {
  return disabled
    ? <span className="btn-ghost cursor-not-allowed opacity-50">Open in {label}</span>
    : <a className="btn-ghost" href={href} target="_blank" rel="noopener noreferrer">Open in {label}<ExternalLink size={13} /></a>;
}

/** Renders prompt text: section markers dimmed/accented, unfilled {{variables}} highlighted. */
function Preview({ text }: { text: string }) {
  return (
    <pre className="whitespace-pre-wrap break-words font-mono text-[12.5px] leading-[1.7]">
      {text.split("\n").map((line, i) => {
        const marker = /^## /.test(line) ? "heading" : /^<\/?[a-z_]+>$/.test(line) ? "tag" : null;
        return (
          <span key={i} className={marker === "heading" ? "text-accent" : marker === "tag" ? "text-dim/70" : undefined}>
            {line.split(/(\{\{[^}]+\}\})/g).map((p, j) => (p.startsWith("{{") ? <span key={j} className="var-token">{p}</span> : p))}
            {"\n"}
          </span>
        );
      })}
    </pre>
  );
}
