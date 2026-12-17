"use client";

import { useEffect, useRef, useState } from "react";
import Intro from "@/components/Intro";
import PhotoUpload, { type UploadedPhoto } from "@/components/PhotoUpload";
import ResultActions from "@/components/ResultActions";
import { metaLine, type ShareMeta } from "@/lib/shareResult";
import { useSettings } from "@/components/Settings";
import { getApiKey, useApiKey } from "@/lib/apiKeyStore";

type Recommendation = {
  country: string;
  place: string;
  matchScore: number;
  reason: string;
  highlights: string[];
  estimatedCost: string;
  bestSeason: string;
  itinerary: string[];
  tips: string;
  photo: { src: string; pageUrl: string; title: string } | null;
};

type Result = {
  summary: string;
  photoInsight?: string;
  recommendations: Recommendation[];
};

const COMPANIONS = ["獨旅", "情侶 / 夫妻", "朋友", "家人（含小孩）", "家人（含長輩）", "同事 / 團體"];
const STYLES = ["自然風景", "逛街購物", "美食", "歷史文化", "海島度假", "冒險刺激", "主題樂園", "放鬆療癒", "夜生活", "攝影打卡"];
const CURRENCIES = ["TWD", "USD", "JPY", "EUR"];
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1); // 狀態用 0 代表還沒決定

function FieldLabel({ no, title, hint }: { no: string; title: string; hint?: string }) {
  return (
    <div className="mb-4 flex items-baseline gap-3">
      <span className="text-sm font-black text-coral">{no}</span>
      <span className="font-bold">{title}</span>
      {hint && <span className="text-xs text-ink/50">{hint}</span>}
    </div>
  );
}

const lineInput =
  "w-full border-0 border-b-2 border-ink/15 bg-transparent px-0 py-2 outline-none transition placeholder:text-ink/30 focus:border-coral";

export default function Home() {
  const [days, setDays] = useState(5);
  const [budget, setBudget] = useState(40000);
  const [currency, setCurrency] = useState("TWD");
  const [companions, setCompanions] = useState(COMPANIONS[0]);
  const [styles, setStyles] = useState<string[]>([]);
  const [departure, setDeparture] = useState("台灣");
  const [month, setMonth] = useState(0);
  const [notes, setNotes] = useState("");
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [resultMeta, setResultMeta] = useState<ShareMeta | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const apiKey = useApiKey();
  const { openSettings } = useSettings();

  useEffect(() => {
    if (loading || result) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [loading, result]);

  function toggleStyle(s: string) {
    setStyles((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (styles.length === 0 && photos.length === 0) {
      setError("請至少選擇一種喜歡的旅行方式，或上傳喜歡的旅遊照片");
      return;
    }
    const key = getApiKey();
    if (!key) {
      setError("請先在「設定」中輸入你的 Gemini API 金鑰");
      openSettings("開始規劃前，請先設定你的 Gemini API 金鑰。");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-gemini-api-key": key },
        body: JSON.stringify({
          days,
          budget,
          currency,
          companions,
          styles,
          departure,
          month,
          notes,
          photos: photos.map(({ mimeType, data }) => ({ mimeType, data })),
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        openSettings(data.error || "API 金鑰無效，請重新設定。");
      }
      if (!res.ok) throw new Error(data.error || "發生錯誤");
      setResult(data);
      setResultMeta({ days, budget, currency, companions, month }); // 記住這次查詢的條件，分享時使用
    } catch (err) {
      setError(err instanceof Error ? err.message : "發生錯誤");
    } finally {
      setLoading(false);
    }
  }

  const chip = (active: boolean) =>
    `border px-3.5 py-2.5 text-sm transition sm:px-4 sm:py-2 ${
      active ? "border-ink bg-ink text-paper" : "border-ink/20 text-ink/80 hover:border-ink hover:text-ink"
    }`;

  return (
    <main className="flex-1">
      <div className="print:hidden">
        <Intro days={days} budget={budget} currency={currency} companions={companions} departure={departure} month={month} />
      </div>

      {/* 規劃表單 */}
      <section id="planner" className="border-t border-ink/10 bg-white print:hidden">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:py-24 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="text-xs font-medium tracking-[0.3em] text-coral">PLAN YOUR TRIP</p>
              <h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">
                填寫你的
                <br />
                旅行條件
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-ink/60">
                條件寫得越具體，推薦就越貼近你。上方的登機證會跟著你的輸入即時更新。
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-10 sm:space-y-12 lg:col-span-8">
            <div className="grid gap-8 sm:grid-cols-2 sm:gap-10">
              <label className="block">
                <FieldLabel no="01" title="旅遊天數" />
                <div className="flex items-end gap-3">
                  <input
                    type="number"
                    min={1}
                    max={60}
                    required
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value))}
                    className={`${lineInput} min-w-0 text-3xl font-black sm:text-4xl`}
                  />
                  <span className="pb-3 text-ink/50">天</span>
                </div>
              </label>

              <label className="block">
                <FieldLabel no="02" title="每人經費" />
                <div className="flex items-end gap-3">
                  <input
                    type="number"
                    min={1}
                    required
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className={`${lineInput} min-w-0 text-3xl font-black sm:text-4xl`}
                  />
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="mb-2 shrink-0 border border-ink/20 bg-transparent px-2 py-1.5 text-base outline-none focus:border-coral sm:text-sm"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </label>
            </div>

            <div>
              <FieldLabel no="03" title="跟誰一起去" />
              <div className="flex flex-wrap gap-2">
                {COMPANIONS.map((c) => (
                  <button type="button" key={c} onClick={() => setCompanions(c)} className={chip(companions === c)}>
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <FieldLabel no="04" title="喜歡的旅行方式" hint={photos.length ? "可複選，已上傳照片時可不選" : "可複選"} />
              <div className="flex flex-wrap gap-2">
                {STYLES.map((s) => (
                  <button type="button" key={s} onClick={() => toggleStyle(s)} className={chip(styles.includes(s))}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-8 sm:grid-cols-2 sm:gap-10">
              <label className="block">
                <FieldLabel no="05" title="出發地" />
                <input value={departure} onChange={(e) => setDeparture(e.target.value)} className={lineInput} />
              </label>
              <label className="block">
                <FieldLabel no="06" title="預計出發月份" hint="會影響氣候與旺淡季" />
                <select
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                  className={`${lineInput} cursor-pointer`}
                >
                  <option value={0}>還沒決定</option>
                  {MONTHS.map((m) => (
                    <option key={m} value={m}>
                      {m} 月
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block">
              <FieldLabel no="07" title="其他需求" hint="選填" />
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="例如：想看雪、不想轉機"
                className={lineInput}
              />
            </label>

            <div>
              <FieldLabel no="08" title="上傳喜歡的旅遊照片" hint="選填，最多 3 張" />
              <p className="-mt-2 mb-4 text-sm leading-relaxed text-ink/60">
                放幾張讓你心動的旅行照片，像是以前去過的地方、收藏的風景或網路上看到的畫面。我們會從照片的景色、氛圍與色調，判斷你偏好的旅行風格。
              </p>
              <PhotoUpload value={photos} onChange={setPhotos} />
            </div>

            {!apiKey && (
              <div className="flex flex-wrap items-center justify-between gap-3 border border-dashed border-ink/25 px-5 py-4 text-sm">
                <span className="text-ink/70">尚未設定 Gemini API 金鑰，設定後才能取得推薦。</span>
                <button
                  type="button"
                  onClick={() => openSettings()}
                  className="border-b border-coral font-medium text-coral hover:text-coral-dark"
                >
                  前往設定 →
                </button>
              </div>
            )}

            {error && <p className="border-l-4 border-coral bg-coral/10 px-4 py-3 text-sm text-coral-dark">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-between bg-ink px-6 py-5 text-base font-medium sm:px-8 sm:text-lg text-paper transition hover:bg-coral disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{loading ? "正在為你比對目的地…" : "找出我的目的地"}</span>
              <span className="transition group-hover:translate-x-1">→</span>
            </button>
          </form>
        </div>
      </section>

      {/* 結果 */}
      <div ref={resultRef} id="results" className="scroll-mt-16 [print-color-adjust:exact]">
        {loading && (
          <section className="mx-auto max-w-6xl px-5 py-16 md:py-24">
            <p className="text-xs font-medium tracking-[0.3em] text-coral">SEARCHING</p>
            <p className="mt-3 text-2xl font-black sm:text-3xl">
              {photos.length ? "正在解讀你的照片，比對航程與預算…" : "正在比對航程、預算與季節…"}
            </p>
            <div className="mt-8 h-1 w-full overflow-hidden bg-ink/10">
              <div className="h-full w-1/3 animate-progress bg-coral" />
            </div>
            <p className="mt-4 text-sm text-ink/50">通常需要 5–10 秒，請稍候。</p>
          </section>
        )}

        {result && resultMeta && (
          <section className="mx-auto max-w-6xl px-5 py-16 md:py-24 print:py-0">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <p className="text-xs font-medium tracking-[0.3em] text-coral">YOUR SHORTLIST</p>
                <h2 className="mt-3 text-3xl font-black sm:text-4xl">為你挑選的三個目的地</h2>
                <p className="mt-3 text-sm text-ink/60">{metaLine(resultMeta)}</p>
              </div>
              <ResultActions result={result} meta={resultMeta} />
            </div>
            <blockquote className="mt-8 max-w-3xl border-l-4 border-coral pl-4 text-lg leading-relaxed sm:pl-6 sm:text-xl text-ink/80">
              {result.summary}
            </blockquote>

            {result.photoInsight && (
              <div className="mt-10 grid max-w-4xl gap-5 bg-paper-dark/60 p-5 sm:gap-6 sm:p-6 sm:grid-cols-[auto_1fr] sm:items-center">
                {photos.length > 0 && (
                  <div className="flex -space-x-4">
                    {photos.map((p, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={p.id}
                        src={p.dataUrl}
                        alt={`你上傳的照片 ${i + 1}`}
                        className="h-16 w-16 border-4 border-paper object-cover shadow sm:h-20 sm:w-20"
                        style={{ transform: `rotate(${(i - 1) * 4}deg)` }}
                      />
                    ))}
                  </div>
                )}
                <div>
                  <p className="text-xs font-medium tracking-[0.3em] text-coral">FROM YOUR PHOTOS</p>
                  <p className="mt-2 leading-relaxed text-ink/80">{result.photoInsight}</p>
                </div>
              </div>
            )}

            <div className="mt-12 space-y-6 sm:space-y-8 md:mt-16">
              {result.recommendations.map((r, i) => (
                <article
                  key={i}
                  className="grid animate-rise break-inside-avoid border border-ink/15 bg-white md:grid-cols-12 print:grid-cols-12"
                  style={{ animationDelay: `${i * 120}ms` }}
                >
                  <div
                    className={`group relative flex min-h-[300px] flex-col justify-between overflow-hidden p-6 text-white sm:min-h-[360px] sm:p-8 md:col-span-5 md:min-h-[340px] lg:col-span-4 print:col-span-4 ${
                      r.photo ? "bg-ink" : i === 0 ? "bg-coral" : "bg-ink"
                    }`}
                  >
                    {r.photo && (
                      <>
                        {/* 維基百科的外部圖片，直接載入原圖縮圖 */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={r.photo.src}
                          alt={`${r.place}的風景照片`}
                          crossOrigin="anonymous"
                          className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/20 to-ink/90" />
                      </>
                    )}

                    <div className="relative">
                      <div className="flex items-start justify-between">
                        <p className="text-5xl font-black opacity-60 sm:text-6xl">{String(i + 1).padStart(2, "0")}</p>
                        {i === 0 && (
                          <span className="bg-coral px-2 py-1 text-[10px] font-medium tracking-[0.3em] text-white">
                            TOP PICK
                          </span>
                        )}
                      </div>
                      <p className="mt-4 text-xs tracking-[0.3em] opacity-80 sm:mt-6">{r.country}</p>
                      <h3 className="mt-2 text-2xl font-black leading-tight drop-shadow sm:text-3xl">{r.place}</h3>
                    </div>

                    <div className="relative mt-8 sm:mt-10">
                      <div className="flex items-baseline justify-between text-xs tracking-[0.2em] opacity-80">
                        <span>MATCH</span>
                        <span className="text-2xl font-black tracking-normal">{r.matchScore}%</span>
                      </div>
                      <div className="mt-2 h-1 w-full bg-white/25">
                        <div
                          className={`h-full ${r.photo && i === 0 ? "bg-coral" : "bg-white"}`}
                          style={{ width: `${Math.min(100, Math.max(0, r.matchScore))}%` }}
                        />
                      </div>
                      {r.photo && (
                        <a
                          href={r.photo.pageUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-4 block text-[10px] tracking-wider text-white/60 hover:text-white"
                        >
                          Photo: {r.photo.title} / Wikipedia
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 md:col-span-7 lg:col-span-8 print:col-span-8">
                    <p className="leading-relaxed text-ink/80">{r.reason}</p>

                    <dl className="mt-6 grid grid-cols-1 gap-px bg-ink/10 text-sm sm:mt-8 sm:grid-cols-2">
                      <div className="bg-white py-3 sm:pr-4">
                        <dt className="text-xs tracking-[0.2em] text-ink/50">預估花費</dt>
                        <dd className="mt-1 font-bold">{r.estimatedCost}</dd>
                      </div>
                      <div className="bg-white py-3 sm:pl-4">
                        <dt className="text-xs tracking-[0.2em] text-ink/50">最佳季節</dt>
                        <dd className="mt-1 font-bold">{r.bestSeason}</dd>
                      </div>
                    </dl>

                    <div className="mt-6 sm:mt-8">
                      <p className="mb-3 text-xs tracking-[0.2em] text-ink/50">必去亮點</p>
                      <ul className="flex flex-wrap gap-2">
                        {r.highlights.map((h, j) => (
                          <li key={j} className="border border-forest/30 bg-forest/5 px-3 py-1 text-sm text-forest">
                            {h}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <details className="group mt-6 border-t border-ink/10 pt-4 sm:mt-8">
                      <summary className="flex cursor-pointer list-none items-center justify-between py-1 font-bold">
                        建議行程
                        <span className="text-coral transition group-open:rotate-45">＋</span>
                      </summary>
                      <ol className="mt-4 space-y-3">
                        {r.itinerary.map((d, j) => (
                          <li key={j} className="flex gap-4 text-sm leading-relaxed text-ink/75">
                            <span className="mt-2 block h-1.5 w-1.5 shrink-0 rotate-45 bg-coral" />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ol>
                    </details>

                    <p className="mt-6 bg-paper px-4 py-3 text-sm leading-relaxed text-ink/70">
                      <span className="mr-2 font-bold text-ink">旅行提醒</span>
                      {r.tips}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
