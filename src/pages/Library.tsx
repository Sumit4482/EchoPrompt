import { ChangeEvent, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Copy, Download, Search, Star, Trash2, Upload, CopyPlus, Plus } from "lucide-react";
import clsx from "clsx";
import { copyText, spotlight, useConfirm, useToast } from "@/components/ui";
import { ScoreRing } from "@/components/ScorePanel";
import { compile, deriveTitle, extractVariables } from "@/lib/prompt";
import { scorePrompt } from "@/lib/score";
import { duplicateInLibrary, exportLibraryJson, importLibraryJson, library, removeFromLibrary, toggleFavorite } from "@/lib/store";

export default function Library() {
  const docs = library.use();
  const nav = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const fileRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [favOnly, setFavOnly] = useState(false);

  const tags = useMemo(() => [...new Set(docs.flatMap((d) => d.tags))].sort(), [docs]);
  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return docs
      .filter((d) => (!favOnly || d.favorite) && (!tag || d.tags.includes(tag)) &&
        (!n || `${d.title} ${Object.values(d.blocks).join(" ")} ${d.tags.join(" ")}`.toLowerCase().includes(n)))
      .sort((a, b) => Number(b.favorite) - Number(a.favorite) || b.updatedAt - a.updatedAt);
  }, [docs, q, tag, favOnly]);

  const exportAll = () => {
    const url = URL.createObjectURL(new Blob([exportLibraryJson()], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `echoprompt-backup-${new Date().toISOString().slice(0, 10)}.json` });
    a.click();
    URL.revokeObjectURL(url);
  };
  const onImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try { toast(`Imported ${importLibraryJson(await f.text())} prompt(s)`); }
    catch (err) { toast(err instanceof Error ? err.message : "Couldn't read that file."); }
  };
  const del = async (id: string, title: string) => {
    if (await confirm({ title: `Delete “${title}”?`, body: "This removes it from your library. It can't be undone.", confirmLabel: "Delete", danger: true })) removeFromLibrary(id);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="eyebrow mb-2">Library</div>
          <h1 className="text-5xl">Your prompts</h1>
          <p className="mt-2 text-sm text-dim">{docs.length} saved · stored in this browser only. Export a backup now and then.</p>
        </div>
        <div className="flex gap-2">
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onImport} />
          <button className="btn-ghost" onClick={() => fileRef.current?.click()}><Upload size={15} />Import</button>
          <button className="btn-ghost" onClick={exportAll} disabled={!docs.length}><Download size={15} />Export</button>
        </div>
      </div>

      {docs.length === 0 ? (
        <div className="card grid place-items-center gap-3 px-6 py-16 text-center">
          <h2 className="text-3xl">Nothing saved yet</h2>
          <p className="max-w-sm text-sm text-dim">Build a prompt, hit Save, and it shows up here, ready to reuse with new variables each time.</p>
          <div className="flex gap-2">
            <button className="btn-accent" onClick={() => nav("/")}>Browse templates</button>
            <button className="btn-ghost" onClick={() => nav("/build")}><Plus size={15} />Blank prompt</button>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-72">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-dim" />
              <input className="field pl-9" placeholder="Search your prompts…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search library" />
            </div>
            <button onClick={() => setFavOnly((v) => !v)} className={clsx("chip !py-1.5", favOnly && "border-accent text-accent")}><Star size={12} />Favorites</button>
            {tags.map((t) => (
              <button key={t} onClick={() => setTag(tag === t ? null : t)} className={clsx("chip !py-1.5", tag === t && "border-accent text-accent")}>#{t}</button>
            ))}
          </div>
          {list.length === 0 && <p className="py-10 text-center text-dim">No prompts match.</p>}
          <div className="stagger grid gap-4 md:grid-cols-2">
            {list.map((d, i) => {
              const title = deriveTitle(d);
              const vars = extractVariables(d.blocks);
              return (
                <article key={d.id} onMouseMove={spotlight} style={{ "--i": Math.min(i, 10) } as React.CSSProperties} className="card spot flex flex-col p-5 transition duration-300 ease-out hover:border-dim/40 hover:shadow-[var(--shadow-lg)]">
                  <div className="flex items-start gap-3">
                    <ScoreRing value={scorePrompt(d.blocks).total} size={44} />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-2xl leading-tight">{title}</h3>
                      <p className="mt-0.5 line-clamp-2 text-[13px] text-dim">{d.blocks.task}</p>
                    </div>
                    <button onClick={() => toggleFavorite(d.id)} aria-label={d.favorite ? "Unfavorite" : "Favorite"}
                      className={clsx("p-1", d.favorite ? "text-accent" : "text-dim hover:text-ink")}>
                      <Star size={17} fill={d.favorite ? "currentColor" : "none"} />
                    </button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5 text-xs text-dim">
                    {vars.length > 0 && <span className="chip">{vars.length} blank{vars.length > 1 ? "s" : ""}</span>}
                    {d.tags.map((t) => <span key={t} className="chip">#{t}</span>)}
                    <span className="ml-auto self-center">{new Date(d.updatedAt).toLocaleDateString()}</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button className="btn-primary flex-1" onClick={() => nav(`/build?id=${d.id}`)}>Open</button>
                    <button className="btn-ghost !px-2.5" aria-label="Copy prompt" title="Copy prompt"
                      onClick={async () => toast((await copyText(compile(d.blocks, d.vars, "markdown"))) ? "Copied" : "Couldn't copy")}><Copy size={15} /></button>
                    <button className="btn-ghost !px-2.5" aria-label="Duplicate" title="Duplicate" onClick={() => duplicateInLibrary(d.id)}><CopyPlus size={15} /></button>
                    <button className="btn-ghost !px-2.5 hover:!text-bad" aria-label="Delete" title="Delete" onClick={() => del(d.id, title)}><Trash2 size={15} /></button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
