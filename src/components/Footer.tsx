export default function Footer() {
  return (
    <footer className="bg-ink text-paper print:hidden">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:grid-cols-2 md:grid-cols-12 md:py-14">
        <div className="sm:col-span-2 md:col-span-5">
          <p className="text-2xl font-black sm:text-3xl">旅途選擇器</p>
          <p className="mt-1 text-[10px] tracking-[0.3em] text-paper/40">TRIP SELECTOR</p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-paper/60">
            把假期、預算、旅伴與喜好放在一起考量，幫你從上百個城市裡，挑出最值得出發的那一個。
          </p>
        </div>

        <div className="md:col-span-3">
          <p className="mb-4 text-xs font-medium tracking-[0.2em] text-coral">EXPLORE</p>
          <ul className="space-y-1 text-sm text-paper/70">
            <li><a href="#inspiration" className="inline-block py-1 transition hover:text-paper">旅行靈感</a></li>
            <li><a href="#how" className="inline-block py-1 transition hover:text-paper">如何運作</a></li>
            <li><a href="#food" className="inline-block py-1 transition hover:text-paper">世界美食</a></li>
            <li><a href="#planner" className="inline-block py-1 transition hover:text-paper">開始規劃</a></li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <p className="mb-4 text-xs font-medium tracking-[0.2em] text-coral">NOTICE</p>
          <p className="text-sm leading-relaxed text-paper/60">
            推薦結果由 Google Gemini 模型生成，費用與行程僅供參考。出發前請再次確認機票、住宿、簽證與當地最新資訊。
          </p>
        </div>
      </div>

      <div className="border-t border-paper/10">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 px-5 py-5 text-xs text-paper/40 sm:flex-row">
          <span>© 2026 旅途選擇器. All rights reserved.</span>
          <span>
            Photos from{" "}
            <a href="https://unsplash.com" target="_blank" rel="noreferrer" className="underline hover:text-paper">
              Unsplash
            </a>{" "}
            · Built with Next.js
          </span>
        </div>
      </div>
    </footer>
  );
}
