import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import clsx from "clsx";

// ---------- Logo: three bars that fade, like an echo ----------
export function Logo({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect x="2" y="4" width="20" height="3.6" rx="1.8" className="fill-accent" />
      <rect x="2" y="10.2" width="14" height="3.6" rx="1.8" className="fill-accent" opacity=".6" />
      <rect x="2" y="16.4" width="8" height="3.6" rx="1.8" className="fill-accent" opacity=".3" />
    </svg>
  );
}

export const Kbd = ({ children }: { children: ReactNode }) => <kbd className="kbd">{children}</kbd>;

// ---------- Toasts ----------
interface ToastItem { id: number; text: string; action?: { label: string; run: () => void } }
const ToastCtx = createContext<(text: string, action?: ToastItem["action"]) => void>(() => {});
// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastCtx);

export interface ConfirmOptions { title: string; body?: string; confirmLabel?: string; danger?: boolean }
export type Confirm = (o: ConfirmOptions) => Promise<boolean>;
const ConfirmCtx = createContext<Confirm>(async () => false);
// eslint-disable-next-line react-refresh/only-export-components
export const useConfirm = () => useContext(ConfirmCtx);

function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ o: ConfirmOptions; done: (v: boolean) => void } | null>(null);
  const confirm = useCallback<Confirm>((o) => new Promise((done) => setState({ o, done })), []);
  const close = (v: boolean) => { state?.done(v); setState(null); };
  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      <Modal open={!!state} onClose={() => close(false)} title={state?.o.title ?? ""}>
        {state?.o.body && <p className="mb-5 text-sm leading-relaxed text-dim">{state.o.body}</p>}
        <div className="flex justify-end gap-2">
          <button className="btn-ghost" onClick={() => close(false)}>Cancel</button>
          <button className={state?.o.danger ? "btn bg-bad text-bg hover:opacity-90" : "btn-primary"} onClick={() => close(true)} autoFocus>
            {state?.o.confirmLabel ?? "Continue"}
          </button>
        </div>
      </Modal>
    </ConfirmCtx.Provider>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  return <ConfirmProvider><ToastHost>{children}</ToastHost></ConfirmProvider>;
}

function ToastHost({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const push = useCallback((text: string, action?: ToastItem["action"]) => {
    const id = Date.now() + Math.random();
    setItems((xs) => [...xs.slice(-2), { id, text, action }]);
    setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), action ? 8000 : 3000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 lg:bottom-6" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className="pointer-events-auto flex animate-toast-in items-center gap-2.5 rounded-xl bg-ink py-2 pl-3 pr-3.5 text-[13px] text-bg shadow-[var(--shadow-lg)]">
            <Check size={14} className="shrink-0 opacity-70" />
            <span>{t.text}</span>
            {t.action && (
              <button className="ml-1 rounded-md bg-bg/15 px-2 py-0.5 text-xs font-semibold transition hover:bg-bg/25"
                onClick={() => { t.action!.run(); setItems((xs) => xs.filter((x) => x.id !== t.id)); }}>
                {t.action.label}
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

// ---------- Modal ----------
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    ref.current?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex animate-fade-in items-end justify-center bg-ink/30 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={onClose}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}
        className={clsx("card max-h-[90vh] w-full animate-sheet-in overflow-auto rounded-b-none p-6 outline-none shadow-[var(--shadow-lg)] sm:animate-scale-in sm:rounded-b-2xl", wide ? "max-w-xl" : "max-w-md")}
        onMouseDown={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl">{title}</h2>
          <button className="btn-quiet !p-1.5" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ---------- Segmented control with a sliding thumb ----------
export function Segmented<T extends string>({ value, onChange, options, label }:
  { value: T; onChange: (v: T) => void; options: { id: T; label: string; hint?: string }[]; label: string }) {
  const i = Math.max(0, options.findIndex((o) => o.id === value));
  return (
    <div role="tablist" aria-label={label} className="relative grid rounded-[10px] bg-sunken p-0.5" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
      <span aria-hidden className="absolute inset-y-0.5 left-0.5 rounded-lg bg-surface shadow-[var(--shadow)] ring-1 ring-line transition-transform duration-300 ease-out"
        style={{ width: `calc((100% - 4px) / ${options.length})`, transform: `translateX(${i * 100}%)` }} />
      {options.map((o) => (
        <button key={o.id} role="tab" aria-selected={value === o.id} title={o.hint} onClick={() => onChange(o.id)}
          className={clsx("relative z-10 px-3 py-1 text-xs font-medium transition-colors duration-200", value === o.id ? "text-ink" : "text-dim hover:text-ink")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

// ---------- Animated number ----------
export function CountUp({ value, className }: { value: number; className?: string }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current, delta = value - start;
    if (delta === 0) return;
    const t0 = performance.now(), dur = 600;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      setShown(Math.round(start + delta * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick); else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); from.current = value; };
  }, [value]);
  return <span className={clsx("tabular-nums", className)}>{shown}</span>;
}

// ---------- Mouse-follow spotlight ----------
export const spotlight = (e: React.MouseEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

// ---------- Auto-growing textarea ----------
export function AutoTextarea({ value, onChange, minRows = 2, className, ...rest }:
  { value: string; onChange: (v: string) => void; minRows?: number } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange">) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [value]);
  return (
    <textarea ref={ref} rows={minRows} value={value} onChange={(e) => onChange(e.target.value)}
      className={clsx("field resize-none leading-relaxed", className)} {...rest} />
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const humanize = (name: string) => {
  const s = name.replace(/_/g, " ").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

// eslint-disable-next-line react-refresh/only-export-components
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}
