"use client";

// 推薦結果的分享文字與分享圖（canvas 繪製，1080×1350，IG 直式比例）

export type ShareRecommendation = {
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

export type ShareResult = {
  summary: string;
  photoInsight?: string;
  recommendations: ShareRecommendation[];
};

export type ShareMeta = {
  days: number;
  budget: number;
  currency: string;
  companions: string;
  month: number; // 預計出發月份，0 代表還沒決定
};

const C = {
  paper: "#f6f1e9",
  paperDark: "#ece4d6",
  ink: "#191c1b",
  coral: "#e4572e",
  white: "#ffffff",
  muted: "rgba(25,28,27,0.55)",
};

export function metaLine(m: ShareMeta) {
  const base = `${m.days} 天 · 每人 ${m.budget.toLocaleString()} ${m.currency} · ${m.companions}`;
  return m.month ? `${base} · ${m.month} 月出發` : base;
}

/** 純文字版本：分享、複製用 */
export function buildShareText(result: ShareResult, meta: ShareMeta, options: { full?: boolean } = {}) {
  const lines = [`【旅途選擇器】我的旅行提案`, metaLine(meta), "", result.summary];
  if (result.photoInsight) lines.push("", `從照片看出：${result.photoInsight}`);
  result.recommendations.forEach((r, i) => {
    lines.push("", `${String(i + 1).padStart(2, "0")}｜${r.country}・${r.place}（適合度 ${r.matchScore}%）`);
    lines.push(`・預估花費：${r.estimatedCost}`, `・最佳季節：${r.bestSeason}`);
    if (options.full) {
      lines.push(`・推薦理由：${r.reason}`, `・必去亮點：${r.highlights.join("、")}`, "・建議行程：");
      r.itinerary.forEach((d) => lines.push(`  - ${d}`));
      lines.push(`・旅行提醒：${r.tips}`);
    } else {
      lines.push(`・必去：${r.highlights.slice(0, 3).join("、")}`);
    }
  });
  return lines.join("\n");
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous"; // 維基媒體允許跨來源讀取，才能畫進 canvas
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** 依寬度斷行（中文逐字、英文單字不拆） */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number) {
  const tokens = text.match(/[A-Za-z0-9'’.,\-]+\s*|\s+|./gu) ?? [];
  const lines: string[] = [];
  let line = "";
  for (const t of tokens) {
    if (ctx.measureText(line + t).width > maxWidth && line) {
      lines.push(line.trimEnd());
      line = t.trimStart();
      if (lines.length === maxLines) break;
    } else {
      line += t;
    }
  }
  if (lines.length < maxLines && line) lines.push(line.trimEnd());
  if (lines.length === maxLines && lines.join("").length < text.replace(/\s+/g, " ").length) {
    let last = lines[maxLines - 1];
    while (last && ctx.measureText(last + "…").width > maxWidth) last = last.slice(0, -1);
    lines[maxLines - 1] = last + "…";
  }
  return lines;
}

function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
}

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  let cx = x;
  for (const ch of text) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + spacing;
  }
}

export async function renderShareImage(result: ShareResult, meta: ShareMeta): Promise<Blob> {
  const W = 1080;
  const H = 1350;
  const PAD = 72;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("瀏覽器不支援圖片產生");

  const recs = result.recommendations.slice(0, 3);

  // 使用網站本身載入的思源黑體。中文字型是依字元範圍分批下載的，
  // 必須先把圖上會出現的字都載入，否則沒出現在網頁上的字會退回系統字型
  const family = getComputedStyle(document.body).fontFamily;
  const allText = [
    "旅途選擇器TRIP SELECTOR MY TRAVEL SHORTLIST 我的旅行提案預估由產生照片來源：Wikipedia / Wikimedia Commons0123456789%…",
    metaLine(meta),
    ...recs.flatMap((r) => [r.country, r.place, r.estimatedCost]),
  ].join("");
  await Promise.all([900, 700, 500].map((w) => document.fonts.load(`${w} 40px ${family}`, allText))).catch(() => {});
  const font = (weight: number, size: number) => `${weight} ${size}px ${family}`;

  const images = await Promise.all(recs.map((r) => (r.photo ? loadImage(r.photo.src) : Promise.resolve(null))));

  // 背景
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = "alphabetic";

  // 品牌列
  ctx.save();
  ctx.translate(PAD + 9, 104);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = C.coral;
  ctx.fillRect(-9, -9, 18, 18);
  ctx.restore();
  ctx.fillStyle = C.ink;
  ctx.font = font(900, 30);
  ctx.fillText("旅途選擇器", PAD + 34, 115);
  const brandW = ctx.measureText("旅途選擇器").width;
  ctx.font = font(500, 16);
  ctx.fillStyle = C.muted;
  spaced(ctx, "TRIP SELECTOR", PAD + 34 + brandW + 18, 113, 5);

  // 標題
  ctx.fillStyle = C.coral;
  ctx.font = font(500, 18);
  spaced(ctx, "MY TRAVEL SHORTLIST", PAD, 188, 6);
  ctx.fillStyle = C.ink;
  ctx.font = font(900, 68);
  ctx.fillText("我的旅行提案", PAD, 268);
  ctx.font = font(500, 26);
  ctx.fillStyle = C.muted;
  ctx.fillText(metaLine(meta), PAD, 318);

  // 三個目的地
  const rowTop = 360;
  const rowH = 272;
  const gap = 24;
  const photoW = 272;
  recs.forEach((r, i) => {
    const y = rowTop + i * (rowH + gap);
    const textX = PAD + photoW + 40;
    const textW = W - PAD - textX - 32;

    ctx.fillStyle = C.white;
    ctx.fillRect(PAD, y, W - PAD * 2, rowH);

    const img = images[i];
    if (img) {
      drawCover(ctx, img, PAD, y, photoW, rowH);
    } else {
      // 沒有照片：純色底 + 淡淡的大字地名
      ctx.fillStyle = i === 0 ? C.coral : C.ink;
      ctx.fillRect(PAD, y, photoW, rowH);
      ctx.save();
      ctx.beginPath();
      ctx.rect(PAD, y, photoW, rowH);
      ctx.clip();
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.font = font(900, 180);
      ctx.fillText([...r.place][0] ?? "", PAD + 40, y + rowH - 30);
      ctx.restore();
    }

    // 名次標籤
    ctx.fillStyle = i === 0 ? C.coral : C.ink;
    ctx.fillRect(PAD, y, 76, 52);
    ctx.fillStyle = C.white;
    ctx.font = font(900, 28);
    ctx.fillText(String(i + 1).padStart(2, "0"), PAD + 18, y + 37);

    // 國家
    ctx.fillStyle = C.coral;
    ctx.font = font(700, 22);
    ctx.fillText(r.country, textX, y + 56);

    // 地點
    ctx.fillStyle = C.ink;
    ctx.font = font(900, 42);
    const placeLines = wrap(ctx, r.place, textW, 2);
    placeLines.forEach((l, j) => ctx.fillText(l, textX, y + 110 + j * 52));

    // 花費
    ctx.font = font(500, 22);
    ctx.fillStyle = C.muted;
    const costLine = wrap(ctx, `預估 ${r.estimatedCost}`, textW, 1)[0] ?? "";
    ctx.fillText(costLine, textX, y + rowH - 70);

    // 適合度
    const barY = y + rowH - 40;
    const score = Math.max(0, Math.min(100, r.matchScore));
    ctx.fillStyle = C.paperDark;
    ctx.fillRect(textX, barY, textW - 90, 8);
    ctx.fillStyle = i === 0 ? C.coral : C.ink;
    ctx.fillRect(textX, barY, ((textW - 90) * score) / 100, 8);
    ctx.font = font(900, 28);
    ctx.fillStyle = C.ink;
    ctx.textAlign = "right";
    ctx.fillText(`${score}%`, textX + textW, barY + 12);
    ctx.textAlign = "left";
  });

  // 頁尾
  ctx.font = font(500, 18);
  ctx.fillStyle = C.muted;
  const hasPhotos = images.some(Boolean);
  ctx.fillText(`由旅途選擇器產生${hasPhotos ? " · 照片來源：Wikipedia / Wikimedia Commons" : ""}`, PAD, H - 44);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("圖片產生失敗"))), "image/png"),
  );
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
