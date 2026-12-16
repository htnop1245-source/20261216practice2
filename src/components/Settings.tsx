"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { maskKey, setApiKey, useApiKey } from "@/lib/apiKeyStore";

type SettingsContextValue = {
  openSettings: (message?: string) => void;
};

const SettingsContext = createContext<SettingsContextValue>({ openSettings: () => {} });

export function useSettings() {
  return useContext(SettingsContext);
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [session, setSession] = useState(0);

  const openSettings = useCallback((msg?: string) => {
    setMessage(msg ?? "");
    setSession((s) => s + 1); // 每次開啟都重新載入目前的金鑰
    setOpen(true);
  }, []);

  return (
    <SettingsContext.Provider value={{ openSettings }}>
      {children}
      <SettingsDialog key={session} open={open} message={message} onClose={() => setOpen(false)} />
    </SettingsContext.Provider>
  );
}

/** Header 右上角的設定按鈕，用圓點顯示是否已設定金鑰 */
export function SettingsButton() {
  const apiKey = useApiKey();
  const { openSettings } = useSettings();
  return (
    <button
      type="button"
      onClick={() => openSettings()}
      className="flex items-center gap-2 px-2 py-2 text-ink/70 transition hover:text-coral sm:px-3"
      aria-label="開啟設定"
    >
      <span className={`block h-2 w-2 rounded-full ${apiKey ? "bg-forest" : "animate-pulse bg-coral"}`} />
      設定
    </button>
  );
}

function SettingsDialog({ open, message, onClose }: { open: boolean; message: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const savedKey = useApiKey();
  const [draft, setDraft] = useState(savedKey);
  const [visible, setVisible] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setApiKey(draft);
    setSaved(true);
    setTimeout(onClose, 600);
  }

  function handleClear() {
    setApiKey("");
    setDraft("");
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain bg-paper p-0 text-ink shadow-2xl backdrop:bg-ink/60 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={handleSave}>
        <div className="flex items-start justify-between border-b border-ink/10 px-5 py-5 sm:px-8 sm:py-6">
          <div>
            <p className="text-xs font-medium tracking-[0.3em] text-coral">SETTINGS</p>
            <h2 className="mt-2 text-2xl font-black">Gemini API 金鑰</h2>
          </div>
          <button type="button" onClick={onClose} className="text-2xl leading-none text-ink/40 hover:text-ink" aria-label="關閉">
            ×
          </button>
        </div>

        <div className="space-y-6 px-5 py-5 sm:px-8 sm:py-6">
          {message && <p className="border-l-4 border-coral bg-coral/10 px-4 py-3 text-sm text-coral-dark">{message}</p>}

          <p className="text-sm leading-relaxed text-ink/70">
            本站採用自備金鑰（BYOK）模式：推薦功能會使用你自己的 Google Gemini API 金鑰。還沒有金鑰的話，可以到{" "}
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="border-b border-coral text-coral hover:text-coral-dark"
            >
              Google AI Studio
            </a>{" "}
            免費申請。
          </p>

          <label className="block">
            <span className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm font-bold">
              API 金鑰
              {savedKey && <span className="text-xs font-normal text-forest">目前已設定：{maskKey(savedKey)}</span>}
            </span>
            <div className="flex border-b-2 border-ink/15 focus-within:border-coral">
              <input
                type={visible ? "text" : "password"}
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  setSaved(false);
                }}
                placeholder="AIza…"
                autoComplete="off"
                spellCheck={false}
                className="w-full min-w-0 bg-transparent py-2 font-mono text-base outline-none sm:text-sm placeholder:text-ink/30"
              />
              <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                className="shrink-0 px-2 text-xs text-ink/50 hover:text-ink"
              >
                {visible ? "隱藏" : "顯示"}
              </button>
            </div>
          </label>

          <ul className="space-y-1 bg-paper-dark/60 px-4 py-3 text-xs leading-relaxed text-ink/60">
            <li>・金鑰只儲存在你這台裝置的瀏覽器（localStorage）。</li>
            <li>・送出查詢時，金鑰會隨請求傳到本站伺服器，再轉送給 Google，伺服器不會保存。</li>
            <li>・使用公用電腦時，用完請按「清除金鑰」。</li>
          </ul>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-ink/10 px-5 py-4 sm:px-8 sm:py-5">
          <button
            type="button"
            onClick={handleClear}
            disabled={!savedKey && !draft}
            className="text-sm text-ink/50 transition hover:text-coral disabled:opacity-30"
          >
            清除金鑰
          </button>
          <button
            type="submit"
            disabled={!draft.trim()}
            className="bg-ink px-6 py-3 text-sm font-medium text-paper transition hover:bg-coral disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saved ? "已儲存 ✓" : "儲存"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
