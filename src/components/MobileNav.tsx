"use client";

import { useEffect, useState } from "react";
import { NAV_LINKS } from "@/lib/navLinks";


/** 手機版選單：漢堡按鈕 + 下拉面板（md 以上隱藏） */
export default function MobileNav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth >= 768 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "關閉選單" : "開啟選單"}
        className="relative flex h-10 w-10 items-center justify-center"
      >
        <span className={`absolute h-0.5 w-5 bg-ink transition ${open ? "rotate-45" : "-translate-y-1.5"}`} />
        <span className={`absolute h-0.5 w-5 bg-ink transition ${open ? "opacity-0" : ""}`} />
        <span className={`absolute h-0.5 w-5 bg-ink transition ${open ? "-rotate-45" : "translate-y-1.5"}`} />
      </button>

      {/* 點選單外的區域關閉 */}
      {open && <div className="fixed inset-0 top-16 bg-ink/30" onClick={() => setOpen(false)} aria-hidden />}

      <nav
        id="mobile-menu"
        className={`absolute inset-x-0 top-16 border-b border-ink/10 bg-paper shadow-lg transition ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <ul className="px-5 py-2">
          {NAV_LINKS.map((l) => (
            <li key={l.href} className="border-b border-ink/10">
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between py-4 text-lg font-bold"
              >
                {l.label}
                <span className="text-coral">→</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="px-5 pb-5 pt-3">
          <a
            href="#planner"
            onClick={() => setOpen(false)}
            className="block bg-coral py-4 text-center font-medium text-white transition hover:bg-coral-dark"
          >
            開始規劃旅程
          </a>
        </div>
      </nav>
    </div>
  );
}
