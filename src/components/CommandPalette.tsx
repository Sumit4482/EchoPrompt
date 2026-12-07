import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, BookMarked, CornerDownLeft, FilePlus2, FileText, LayoutGrid, Library, Moon, Search, Sun } from "lucide-react";
import clsx from "clsx";
import { TEMPLATES } from "@/data/templates";
import { deriveTitle, newDoc } from "@/lib/prompt";
import { library, startDraft, theme } from "@/lib/store";
import { Kbd, useConfirm } from "./ui";

interface Item { id: string; group: string; label: string; hint?: string; icon: JSX.Element; run: () => void }

export default function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNavigate();
  const confirm = useConfirm();
  const docs = library.use();
  const mode = theme.use();
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (open) { setQ(""); setCursor(0); } }, [open]);

  const items = useMemo<Item[]>(() => {
    const go = (fn: () => void) => () => { onClose(); fn(); };
    const base: Item[] = [
      { id: "new", group: "Actions", label: "New blank prompt", icon: <FilePlus2 size={15} />, run: go(async () => { if (await startDraft(newDoc(), confirm)) nav("/build"); }) },
      { id: "theme", group: "Actions", label: mode === "dark" ? "Switch to light mode" : "Switch to dark mode", icon: mode === "dark" ? <Sun size={15} /> : <Moon size={15} />, run: go(() => theme.set(mode === "dark" ? "light" : "dark")) },
      { id: "p-tpl", group: "Go to", label: "Templates", icon: <LayoutGrid size={15} />, run: go(() => nav("/")) },
      { id: "p-build", group: "Go to", label: "Builder", icon: <FileText size={15} />, run: go(() => nav("/build")) },
      { id: "p-lib", group: "Go to", label: "Library", icon: <Library size={15} />, run: go(() => nav("/library")) },
    ];
    const mine = docs.map<Item>((d) => ({ id: `d-${d.id}`, group: "Your prompts", label: deriveTitle(d), hint: d.tags.map((t) => `#${t}`).join(" "), icon: <BookMarked size={15} />, run: go(() => nav(`/build?id=${d.id}`)) }));
    const tpls = TEMPLATES.map<Item>((t) => ({ id: `t-${t.id}`, group: "Templates", label: t.title, hint: t.category, icon: <FileText size={15} />, run: go(() => nav(`/build?t=${t.id}`)) }));
    const all = [...base, ...mine, ...tpls];
    const n = q.trim().toLowerCase();
    return n ? all.filter((i) => `${i.label} ${i.hint ?? ""} ${i.group}`.toLowerCase().includes(n)) : all.filter((i) => i.group !== "Templates" || TEMPLATES.slice(0, 5).some((t) => `t-${t.id}` === i.id));
  }, [q, docs, mode, nav, onClose, confirm]);

  useEffect(() => { setCursor(0); }, [q]);
  useEffect(() => { listRef.current?.querySelector(`[data-i="${cursor}"]`)?.scrollIntoView({ block: "nearest" }); }, [cursor]);

  if (!open) return null;
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setCursor((c) => Math.min(items.length - 1, c + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setCursor((c) => Math.max(0, c - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); items[cursor]?.run(); }
    else if (e.key === "Escape") onClose();
  };

  let lastGroup = "";
  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in items-start justify-center bg-ink/30 px-4 pt-[12vh] backdrop-blur-sm" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Command palette" onKeyDown={onKey} onMouseDown={(e) => e.stopPropagation()}
        className="card w-full max-w-xl animate-scale-in overflow-hidden shadow-[var(--shadow-lg)]">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search size={16} className="text-dim" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search templates, prompts, actions…"
            className="h-12 flex-1 bg-transparent text-sm placeholder:text-dim/70 focus:outline-none" aria-label="Search" />
          <Kbd>esc</Kbd>
        </div>
        <div ref={listRef} className="max-h-[50vh] overflow-auto p-2">
          {items.length === 0 && <p className="px-3 py-8 text-center text-sm text-dim">Nothing matches “{q}”.</p>}
          {items.map((it, i) => {
            const header = it.group !== lastGroup ? it.group : null;
            lastGroup = it.group;
            return (
              <div key={it.id}>
                {header && <div className="eyebrow px-3 pb-1 pt-3">{header}</div>}
                <button data-i={i} onMouseMove={() => setCursor(i)} onClick={it.run}
                  className={clsx("flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors", i === cursor ? "bg-sunken text-ink" : "text-dim")}>
                  <span className={clsx("transition-colors", i === cursor && "text-accent")}>{it.icon}</span>
                  <span className="flex-1 truncate text-ink">{it.label}</span>
                  {it.hint && <span className="truncate text-xs text-dim">{it.hint}</span>}
                  {i === cursor && <ArrowRight size={13} className="shrink-0 text-dim" />}
                </button>
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-4 border-t border-line px-4 py-2 text-[11px] text-dim">
          <span className="flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd>navigate</span>
          <span className="flex items-center gap-1"><Kbd><CornerDownLeft size={10} /></Kbd>open</span>
        </div>
      </div>
    </div>
  );
}
