import { ExternalLink } from "lucide-react";
import { Modal } from "./ui";
import { aiSettings } from "@/lib/store";
import { PROVIDERS } from "@/lib/ai";

export default function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = aiSettings.use();
  const p = PROVIDERS[s.provider];
  return (
    <Modal open={open} onClose={onClose} title="AI assistant (optional)">
      <p className="mb-5 text-[13px] leading-relaxed text-dim">
        EchoPrompt works fully without AI. Add your own API key to turn a one-line idea into a complete prompt, or to improve an existing one.
        Your key is stored only in this browser and sent only to the provider you choose.
      </p>
      <label className="mb-1.5 block text-xs font-medium text-dim">Provider</label>
      <select className="field mb-3" value={s.provider}
        onChange={(e) => aiSettings.set({ ...s, provider: e.target.value as typeof s.provider })}>
        {Object.entries(PROVIDERS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
      </select>
      <label className="mb-1.5 block text-xs font-medium text-dim">API key</label>
      <input className="field mb-1 font-mono" type="password" autoComplete="off" spellCheck={false}
        placeholder="Paste key…" value={s.keys[s.provider] ?? ""}
        onChange={(e) => aiSettings.set({ ...s, keys: { ...s.keys, [s.provider]: e.target.value } })} />
      <a href={p.keyUrl} target="_blank" rel="noreferrer" className="mb-3 inline-flex items-center gap-1 text-xs text-accent hover:underline">
        Get a key <ExternalLink size={11} />
      </a>
      <label className="mb-1.5 mt-3 block text-xs font-medium text-dim">Model (optional)</label>
      <input className="field font-mono" placeholder={p.defaultModel} value={s.models[s.provider] ?? ""}
        onChange={(e) => aiSettings.set({ ...s, models: { ...s.models, [s.provider]: e.target.value } })} />
      <div className="mt-5 flex justify-end"><button className="btn-primary" onClick={onClose}>Done</button></div>
    </Modal>
  );
}
