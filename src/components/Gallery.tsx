import Image from "next/image";

// 照片來源：Unsplash（Unsplash License，可免費商用）
const DESTINATIONS = [
  { src: "/images/kyoto.jpg", country: "JAPAN", city: "京都", note: "古寺、町家與石板坡道", span: "md:col-span-2 md:row-span-2" },
  { src: "/images/bali.jpg", country: "INDONESIA", city: "峇里島", note: "湖上神廟與梯田", span: "md:row-span-2" },
  { src: "/images/iceland.jpg", country: "ICELAND", city: "冰島南岸", note: "峽谷、瀑布與極光", span: "md:row-span-2" },
  { src: "/images/santorini.jpg", country: "GREECE", city: "聖托里尼", note: "愛琴海的白色夕陽", span: "md:col-span-2" },
  { src: "/images/paris.jpg", country: "FRANCE", city: "巴黎", note: "塞納河畔的黃昏", span: "" },
  { src: "/images/swiss.jpg", country: "SWITZERLAND", city: "勞特布魯能", note: "阿爾卑斯山谷小鎮", span: "" },
];

const FOODS = [
  { src: "/images/sushi.jpg", country: "日本", dish: "握壽司與花壽司" },
  { src: "/images/padthai.jpg", country: "泰國", dish: "鮮蝦泰式炒河粉" },
  { src: "/images/pizza.jpg", country: "義大利", dish: "窯烤拿坡里披薩" },
  { src: "/images/croissant.jpg", country: "法國", dish: "奶油可頌" },
  { src: "/images/tacos.jpg", country: "墨西哥", dish: "街頭塔可" },
];

export function Destinations() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-4 pt-24">
      <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium tracking-[0.3em] text-coral">INSPIRATION</p>
          <h2 className="mt-3 text-4xl font-black">世界那麼大，總有一處剛好適合你</h2>
        </div>
        <a href="#planner" className="shrink-0 border-b border-ink/40 pb-1 text-sm transition hover:border-coral hover:text-coral">
          找出我的目的地 →
        </a>
      </div>

      <div className="grid auto-rows-[240px] grid-cols-1 gap-3 sm:grid-cols-2 md:auto-rows-[220px] md:grid-cols-4">
        {DESTINATIONS.map((d) => (
          <figure key={d.city} className={`group relative overflow-hidden bg-ink ${d.span}`}>
            <Image
              src={d.src}
              alt={`${d.city}風景`}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
            <figcaption className="absolute inset-x-0 bottom-0 p-5 text-paper">
              <p className="text-[10px] tracking-[0.3em] text-paper/70">{d.country}</p>
              <p className="mt-1 text-2xl font-black">{d.city}</p>
              <p className="mt-1 max-h-0 overflow-hidden text-sm text-paper/80 transition-all duration-500 group-hover:max-h-10">
                {d.note}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function Foods() {
  return (
    <section className="bg-ink py-24 text-paper">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.3em] text-coral">TASTE THE WORLD</p>
            <h2 className="mt-3 text-4xl font-black">旅行的記憶，常常從一口開始</h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-paper/60">
            選擇「美食」作為旅行方式，我們會把在地小吃、市場與名店一起排進你的行程。
          </p>
        </div>

        <ul className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
          {FOODS.map((f, i) => (
            <li key={f.dish} className="group w-56 shrink-0 snap-start md:w-auto">
              <div className={`relative aspect-[3/4] overflow-hidden ${i % 2 ? "md:mt-10" : ""}`}>
                <Image
                  src={f.src}
                  alt={f.dish}
                  fill
                  sizes="(min-width: 768px) 20vw, 224px"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
              <p className="mt-4 text-[10px] tracking-[0.3em] text-coral">{f.country}</p>
              <p className="mt-1 text-lg font-semibold">{f.dish}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
