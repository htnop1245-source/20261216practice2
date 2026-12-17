import Image from "next/image";
import { Destinations, Foods } from "@/components/Gallery";

type TicketProps = {
  days: number;
  budget: number;
  currency: string;
  companions: string;
  departure: string;
  month: number; // 0 代表還沒決定
};

const MONTH_ABBR = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

const CITIES = ["京都", "里斯本", "清邁", "雷克雅維克", "峇里島", "布拉格", "首爾", "馬拉喀什", "墨爾本", "伊斯坦堡", "哥本哈根", "函館"];

const STEPS = [
  { title: "說說你的假期", desc: "天數、每人預算、跟誰出發，還有你最想要的旅行節奏。" },
  { title: "交叉比對條件", desc: "同時考量飛行時間、當地物價、季節氣候與旅伴需求。" },
  { title: "收到三個提案", desc: "每個目的地附上適合度、預估花費、亮點與每日行程。" },
];

function formatBudget(n: number) {
  if (!Number.isFinite(n) || n <= 0) return "—";
  return n >= 10000 ? `${Math.round(n / 1000)}K` : n.toLocaleString();
}

function Ticket({ days, budget, currency, companions, departure, month }: TicketProps) {
  return (
    <div className="relative mx-auto w-full max-w-sm pb-40 sm:max-w-md sm:pb-44">
      <div className="absolute -right-4 -top-4 h-28 w-28 rounded-full bg-coral sm:-right-6 sm:-top-6 sm:h-40 sm:w-40" />
      <div className="absolute -left-4 bottom-24 h-16 w-16 rounded-full border-8 border-forest sm:-left-8 sm:h-24 sm:w-24 sm:border-[10px]" />

      <div className="relative ml-auto aspect-[4/5] w-4/5 overflow-hidden bg-ink shadow-xl">
        <Image
          src="/images/venice.jpg"
          alt="威尼斯大運河與里阿爾托橋"
          fill
          priority
          sizes="(min-width: 640px) 360px, 80vw"
          className="object-cover"
        />
        <span className="absolute right-3 top-3 bg-paper px-2 py-1 text-[10px] tracking-[0.3em]">VENICE · ITALY</span>
      </div>

      <div className="absolute bottom-0 left-0 w-[92%] rotate-2 sm:w-[88%] bg-ink text-paper shadow-2xl transition hover:rotate-0">
        <div className="flex items-center justify-between border-b border-dashed border-paper/20 px-5 py-3 text-[10px] sm:px-6 sm:py-4 tracking-[0.3em] text-paper/50">
          <span>BOARDING PASS</span>
          <span>NO. 2026</span>
        </div>

        <div className="flex items-end justify-between gap-2 px-5 py-5 sm:px-6 sm:py-6">
          <div>
            <p className="text-[10px] tracking-[0.3em] text-paper/50">FROM</p>
            <p className="mt-1 max-w-[6rem] truncate text-2xl font-black sm:max-w-[7rem] sm:text-3xl">{departure || "台灣"}</p>
          </div>
          <svg viewBox="0 0 24 24" className="mb-2 h-6 w-6 fill-coral" aria-hidden>
            <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />
          </svg>
          <div className="text-right">
            <p className="text-[10px] tracking-[0.3em] text-paper/50">TO</p>
            <p className="mt-1 text-2xl font-black text-coral sm:text-3xl">？？？</p>
          </div>
        </div>

        <div className="grid grid-cols-3 border-t border-paper/10 text-center">
          {[
            ["DAYS", String(days || "—").padStart(2, "0")],
            ["BUDGET", formatBudget(budget)],
            ["WITH", (companions ?? "").split(/[（ /]/)[0] || "—"],
          ].map(([k, v]) => (
            <div key={k} className="min-w-0 border-r border-paper/10 px-2 py-3 last:border-r-0 sm:py-4">
              <p className="text-[10px] tracking-[0.3em] text-paper/50">{k}</p>
              <p className="mt-1 truncate text-base font-semibold sm:text-lg">{v}</p>
            </div>
          ))}
        </div>

        <div className="relative border-t border-dashed border-paper/20 px-5 py-3 sm:px-6 sm:py-4">
          <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-paper" />
          <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-paper" />
          <div className="flex h-8 items-stretch gap-[3px] overflow-hidden sm:h-10" aria-hidden>
            {Array.from({ length: 42 }).map((_, i) => (
              <span key={i} className="bg-paper/80" style={{ width: [1, 3, 2, 1, 4, 2][i % 6] }} />
            ))}
          </div>
          <p className="mt-2 truncate text-[10px] tracking-[0.25em] text-paper/40 sm:tracking-[0.3em]">{currency} · {MONTH_ABBR[month - 1] ?? "ANYTIME"} · GATE OPEN</p>
        </div>
      </div>
    </div>
  );
}

export default function Intro(props: TicketProps) {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 overflow-x-clip px-5 pb-16 pt-10 sm:pt-14 md:grid-cols-12 md:gap-10 md:pb-20 md:pt-20 lg:gap-16">
        <div className="animate-rise md:col-span-7">
          <p className="flex items-center gap-3 text-xs font-medium tracking-[0.3em] text-coral">
            <span className="h-px w-10 bg-coral" />
            YOUR NEXT DESTINATION
          </p>
          <h1 className="mt-6 text-[2.75rem] font-black leading-[1.15] tracking-tight sm:text-6xl md:text-[3.25rem] lg:text-7xl">
            打造專屬你的
            <br />
            <span className="relative inline-block">
              <span className="relative z-10">開心旅程</span>
              <span className="absolute inset-x-0 bottom-1 h-4 bg-coral/30 sm:h-5" />
            </span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-ink/70 sm:mt-8 sm:text-lg">
            假期有限、預算有限，但選擇太多。告訴我們你的條件，
            我們從世界各地的城市中，替你挑出最值得出發的三個地方。
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 sm:mt-10">
            <a href="#planner" className="w-full bg-coral px-8 py-4 text-center font-medium text-white transition hover:bg-coral-dark sm:w-auto">
              開始規劃旅程 →
            </a>
            <a href="#how" className="border-b border-ink/40 pb-1 text-sm transition hover:border-coral hover:text-coral">
              了解如何運作
            </a>
          </div>

          <dl className="mt-10 grid max-w-md grid-cols-3 border-t border-ink/15 pt-6 sm:mt-14">
            {[
              ["3", "量身目的地"],
              ["10", "種旅行風格"],
              ["6", "種旅伴組合"],
            ].map(([n, l]) => (
              <div key={l}>
                <dt className="text-3xl font-black sm:text-4xl">{n}</dt>
                <dd className="mt-1 text-xs text-ink/60">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="animate-rise [animation-delay:150ms] md:col-span-5">
          <Ticket {...props} />
        </div>
      </section>

      {/* 城市跑馬燈 */}
      <div className="overflow-hidden border-y border-ink bg-ink py-3 text-paper sm:py-4">
        <div className="flex w-max animate-marquee">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
              {CITIES.map((c) => (
                <span key={c} className="flex items-center text-lg font-semibold sm:text-2xl">
                  <span className="px-5 sm:px-8">{c}</span>
                  <span className="block h-2 w-2 rotate-45 bg-coral" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <Destinations />

      {/* 如何運作 */}
      <section id="how" className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <div className="mb-10 flex flex-col justify-between gap-4 md:mb-14 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.3em] text-coral">HOW IT WORKS</p>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">三個步驟，找到出發的理由</h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-ink/60">
            不用再開二十個分頁比價爬文。把條件交給我們，你只需要決定什麼時候出發。
          </p>
        </div>

        <ol className="grid gap-px bg-ink/15 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="group bg-paper p-6 transition hover:bg-paper-dark sm:p-8">
              <span className="text-5xl font-black text-ink/15 transition sm:text-6xl group-hover:text-coral">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="mt-4 text-xl font-bold sm:mt-6">{s.title}</p>
              <p className="mt-3 text-sm leading-relaxed text-ink/60">{s.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      <Foods />
    </>
  );
}
