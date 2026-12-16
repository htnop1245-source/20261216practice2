import Link from "next/link";
import { SettingsButton } from "@/components/Settings";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper/90 backdrop-blur print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="group flex items-center gap-3">
          <span className="block h-3 w-3 rotate-45 bg-coral transition group-hover:rotate-[135deg]" />
          <span className="text-xl font-black tracking-wide">旅途選擇器</span>
          <span className="hidden text-[10px] font-medium tracking-[0.3em] text-ink/50 sm:block">TRIP SELECTOR</span>
        </Link>

        <nav className="flex items-center gap-2 text-sm">
          <a href="#how" className="hidden px-3 py-2 text-ink/70 transition hover:text-coral sm:block">
            如何運作
          </a>
          <SettingsButton />
          <a href="#planner" className="bg-ink px-5 py-2.5 font-medium text-paper transition hover:bg-coral">
            開始規劃
          </a>
        </nav>
      </div>
    </header>
  );
}
