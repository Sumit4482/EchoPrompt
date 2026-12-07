import { ReactNode, useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Moon, Search, Settings, Sun } from "lucide-react";
import clsx from "clsx";
import { theme } from "@/lib/store";
import { Kbd, Logo } from "./ui";
import SettingsModal from "./SettingsModal";
import CommandPalette from "./CommandPalette";

const link = ({ isActive }: { isActive: boolean }) =>
  clsx("relative rounded-lg px-2 py-1.5 text-[13px] sm:px-3 font-medium transition-colors duration-200",
    isActive ? "text-ink" : "text-dim hover:text-ink");

export default function Layout({ children }: { children: ReactNode }) {
  const mode = theme.use();
  const loc = useLocation();
  const [settings, setSettings] = useState(false);
  const [palette, setPalette] = useState(false);

  useEffect(() => { document.documentElement.classList.toggle("dark", mode === "dark"); }, [mode]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((v) => !v); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [loc.pathname]);

  const nav = [{ to: "/", label: "Templates", end: true }, { to: "/build", label: "Builder" }, { to: "/library", label: "Library" }];
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-line/70 bg-bg/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-0.5 px-3 sm:gap-1 sm:px-4">
          <Link to="/" className="mr-1.5 flex sm:mr-3 items-center gap-2.5 text-[22px] leading-none tracking-tight">
            <Logo size={20} />
            <span className="hidden font-display min-[420px]:inline">EchoPrompt</span>
          </Link>
          <nav className="flex items-center">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={link}>
                {({ isActive }) => (
                  <>
                    {n.label}
                    <span className={clsx("absolute inset-x-2 -bottom-[13px] sm:inset-x-3 h-px bg-ink transition-transform duration-300 ease-out", isActive ? "scale-x-100" : "scale-x-0")} />
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <button onClick={() => setPalette(true)} className="mr-1 hidden items-center gap-2 rounded-[10px] border border-line bg-surface py-1.5 pl-2.5 pr-1.5 text-xs text-dim transition hover:border-dim/50 hover:text-ink sm:flex">
              <Search size={13} />Search<span className="ml-6 flex gap-0.5"><Kbd>⌘</Kbd><Kbd>K</Kbd></span>
            </button>
            <button className="btn-quiet !p-1.5 sm:hidden" onClick={() => setPalette(true)} aria-label="Search"><Search size={16} /></button>
            <button className="btn-quiet !p-1.5 sm:!p-2" onClick={() => setSettings(true)} aria-label="AI settings" title="AI settings"><Settings size={16} /></button>
            <button className="btn-quiet group !p-1.5 sm:!p-2" onClick={() => theme.set(mode === "dark" ? "light" : "dark")} aria-label="Toggle dark mode" title="Toggle dark mode">
              <span className="relative block h-4 w-4">
                <Sun size={16} className={clsx("absolute inset-0 transition-all duration-500 ease-out", mode === "dark" ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0")} />
                <Moon size={16} className={clsx("absolute inset-0 transition-all duration-500 ease-out", mode === "dark" ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100")} />
              </span>
            </button>
          </div>
        </div>
      </header>
      <main key={loc.pathname} className="flex-1 animate-fade-in">{children}</main>
      <footer className="border-t border-line/70 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-dim sm:flex-row">
          <span className="flex items-center gap-2"><Logo size={14} />EchoPrompt</span>
          <span>No account. No tracking. Your prompts never leave this browser.</span>
        </div>
      </footer>
      <SettingsModal open={settings} onClose={() => setSettings(false)} />
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </div>
  );
}
