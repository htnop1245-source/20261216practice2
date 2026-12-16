import Link from "next/link";
import { SettingsButton } from "@/components/Settings";
import MobileNav from "@/components/MobileNav";
import { NAV_LINKS } from "@/lib/navLinks";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper/90 backdrop-blur print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-5">
        <Link href="/" className="group flex min-w-0 items-center gap-2.5 sm:gap-3">
          <span className="block h-3 w-3 shrink-0 rotate-45 bg-coral transition group-hover:rotate-[135deg]" />
          <span className="whitespace-nowrap text-lg font-black tracking-wide sm:text-xl">旅途選擇器</span>
          <span className="hidden text-[10px] font-medium tracking-[0.3em] text-ink/50 lg:block">TRIP SELECTOR</span>
        </Link>

        <nav className="flex shrink-0 items-center gap-1 text-sm sm:gap-2">
          {/* 平板、桌機：完整連結 */}
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="hidden px-3 py-2 text-ink/70 transition hover:text-coral md:block">
              {l.label}
            </a>
          ))}
          <SettingsButton />
          <a
            href="#planner"
            className="hidden bg-ink px-5 py-2.5 font-medium text-paper transition hover:bg-coral sm:block"
          >
            開始規劃
          </a>
          {/* 手機：漢堡選單 */}
          <MobileNav />
        </nav>
      </div>
    </header>
  );
}
