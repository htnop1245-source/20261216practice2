"use client";

import { useState } from "react";
import {
  buildShareText,
  downloadBlob,
  renderShareImage,
  type ShareMeta,
  type ShareResult,
} from "@/lib/shareResult";

type Busy = "" | "share" | "image";

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d={d} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// 簡單線條圖示（24×24）
const ICONS = {
  share: "M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7",
  image: "M4 5h16v14H4zM4 16l4.5-4.5 4 4 2.5-2.5L20 18M15.5 9h.01",
  pdf: "M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
};

export default function ResultActions({ result, meta }: { result: ShareResult; meta: ShareMeta }) {
  const [busy, setBusy] = useState<Busy>("");
  const [toast, setToast] = useState("");

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  }

  async function copy(text: string, msg = "已複製到剪貼簿") {
    try {
      await navigator.clipboard.writeText(text);
      flash(msg);
    } catch {
      flash("複製失敗，請手動選取文字");
    }
  }

  async function handleShare() {
    const text = buildShareText(result, meta);
    if (navigator.share) {
      setBusy("share");
      try {
        await navigator.share({ title: "我的旅行提案｜旅途選擇器", text, url: location.origin });
      } catch (err) {
        // 使用者自己取消分享不算錯誤
        if (!(err instanceof DOMException && err.name === "AbortError")) await copy(text, "無法開啟分享，已改為複製文字");
      } finally {
        setBusy("");
      }
    } else {
      await copy(text, "已複製分享文字，可以貼給朋友了");
    }
  }

  async function handleImage() {
    setBusy("image");
    try {
      const blob = await renderShareImage(result, meta);
      downloadBlob(blob, `旅行提案-${result.recommendations.map((r) => r.place).join("-").slice(0, 40)}.png`);
      flash("分享圖已下載");
    } catch {
      flash("圖片產生失敗，請再試一次");
    } finally {
      setBusy("");
    }
  }

  function handlePdf() {
    // 列印前展開所有行程，列印完恢復原狀
    const details = Array.from(document.querySelectorAll<HTMLDetailsElement>("#results details"));
    const wasOpen = details.map((d) => d.open);
    details.forEach((d) => (d.open = true));
    window.addEventListener("afterprint", () => details.forEach((d, i) => (d.open = wasOpen[i])), { once: true });
    window.print();
  }

  const btn =
    "flex items-center justify-center gap-2 whitespace-nowrap border border-ink/20 px-4 py-3 text-sm transition sm:py-2.5 hover:border-ink hover:bg-ink hover:text-paper disabled:cursor-wait disabled:opacity-50";

  return (
    <div className="relative print:hidden">
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <button type="button" onClick={handleShare} disabled={!!busy} className={`${btn} border-coral bg-coral text-white hover:border-coral-dark hover:bg-coral-dark`}>
          <Icon d={ICONS.share} />
          {busy === "share" ? "分享中…" : "分享"}
        </button>
        <button type="button" onClick={handleImage} disabled={!!busy} className={btn}>
          <Icon d={ICONS.image} />
          {busy === "image" ? "產生中…" : "下載分享圖"}
        </button>
        <button type="button" onClick={handlePdf} disabled={!!busy} className={btn}>
          <Icon d={ICONS.pdf} />
          下載 PDF
        </button>
        <button type="button" onClick={() => copy(buildShareText(result, meta, { full: true }), "已複製完整行程")} disabled={!!busy} className={btn}>
          <Icon d={ICONS.copy} />
          複製文字
        </button>
      </div>

      <p
        role="status"
        className={`absolute left-0 top-full z-10 mt-3 bg-ink px-4 py-2 text-sm text-paper shadow-lg transition ${
          toast ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0"
        }`}
      >
        {toast}
      </p>
    </div>
  );
}
