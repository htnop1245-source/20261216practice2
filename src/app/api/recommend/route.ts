// POST /api/recommend
// 接收使用者的旅遊條件，呼叫 Gemini API 分析，回傳推薦的國家與地點（附維基百科照片）

import { findPlacePhotos } from "@/lib/placePhotos";

// 速度實測（2026-12，同一組條件，含照片時約多 2 秒）：
//   gemini-3.5-flash-lite      約 4–7 秒
//   gemini-flash-lite-latest   約 4–6 秒
//   gemini-3.5-flash           30–50 秒，常逾時或 503 過載
// lite 模型的推薦與照片解讀品質實測足夠，因此改用 lite 為主。
// 主要模型過載（503）或逾時時，依序改用備援模型；lite 正常 10 秒內完成，
// 逾時設短一點，卡住時才能快速換下一個，而不是讓使用者乾等。
const MODELS: { name: string; timeoutMs: number }[] = [
  { name: "gemini-3.5-flash-lite", timeoutMs: 20_000 },
  { name: "gemini-flash-lite-latest", timeoutMs: 20_000 },
  { name: "gemini-3.5-flash", timeoutMs: 45_000 }, // 最後手段：較慢但兩個 lite 都失敗時仍能給出結果
];

function geminiUrl(model: string) {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
}

/** 這些狀況換個模型再試通常就會成功 */
function isRetryable(status: number) {
  return status === 500 || status === 503 || status === 504;
}

type RecommendRequest = {
  days: number;
  budget: number;
  currency: string;
  companions: string;
  styles: string[];
  departure?: string;
  month: number; // 預計出發月份 1–12，0 代表還沒決定
  notes?: string;
  photos: { mimeType: string; data: string }[];
};

// 使用者上傳的參考照片（前端已壓縮成最長邊 1024px 的 JPEG）
const MAX_PHOTOS = 3;
const MAX_PHOTO_BASE64 = 3_000_000; // 單張約 2.2MB 上限
const PHOTO_MIME = ["image/jpeg", "image/png", "image/webp"];

// 要求 Gemini 依照這個結構回傳 JSON
const responseSchema = {
  type: "OBJECT",
  properties: {
    summary: { type: "STRING", description: "針對使用者條件的整體分析，2-3 句" },
    photoInsight: {
      type: "STRING",
      description: "僅在使用者有上傳照片時填寫：從照片看出的旅行偏好（景觀類型、氛圍、色調、活動），以及它如何影響這次推薦，2-3 句",
    },
    recommendations: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          country: { type: "STRING" },
          place: { type: "STRING", description: "城市或地區" },
          matchScore: { type: "INTEGER", description: "0-100 的適合程度" },
          reason: { type: "STRING", description: "為什麼適合這位使用者" },
          highlights: { type: "ARRAY", items: { type: "STRING" }, description: "推薦景點或活動" },
          estimatedCost: { type: "STRING", description: "預估總花費，含使用者的幣別" },
          bestSeason: { type: "STRING" },
          itinerary: { type: "ARRAY", items: { type: "STRING" }, description: "簡易每日行程" },
          tips: { type: "STRING" },
          photoWikiTitles: {
            type: "ARRAY",
            items: { type: "STRING" },
            description:
              "3 個確實存在的英文維基百科條目精確標題，用來抓代表照片：第 1、2 個是此地最知名的風景地標或景點（例如 \"Tanah Lot\"、\"Cape Manzamo\"），第 3 個是城市或地區本身",
          },
        },
        required: [
          "country", "place", "matchScore", "reason", "highlights",
          "estimatedCost", "bestSeason", "itinerary", "tips", "photoWikiTitles",
        ],
      },
    },
  },
  required: ["summary", "recommendations"],
};

function validate(body: unknown): RecommendRequest | string {
  if (!body || typeof body !== "object") return "請求格式錯誤";
  const b = body as Record<string, unknown>;
  const days = Number(b.days);
  const budget = Number(b.budget);
  if (!Number.isFinite(days) || days < 1 || days > 60) return "旅遊天數需介於 1 到 60 天";
  if (!Number.isFinite(budget) || budget <= 0) return "請輸入有效的經費";
  if (typeof b.companions !== "string" || !b.companions.trim()) return "請選擇跟誰去旅遊";
  const month = b.month === undefined ? 0 : Number(b.month);
  if (!Number.isInteger(month) || month < 0 || month > 12) return "出發月份格式錯誤";

  const styles = Array.isArray(b.styles)
    ? b.styles.filter((s): s is string => typeof s === "string").map((s) => s.slice(0, 30)).slice(0, 12)
    : [];

  const rawPhotos = Array.isArray(b.photos) ? b.photos : [];
  if (rawPhotos.length > MAX_PHOTOS) return `最多上傳 ${MAX_PHOTOS} 張照片`;
  const photos: RecommendRequest["photos"] = [];
  for (const p of rawPhotos) {
    const { mimeType, data } = (p ?? {}) as Record<string, unknown>;
    if (typeof mimeType !== "string" || !PHOTO_MIME.includes(mimeType)) return "照片格式不支援";
    if (typeof data !== "string" || !data || data.length > MAX_PHOTO_BASE64 || !/^[A-Za-z0-9+/=]+$/.test(data)) {
      return "照片檔案過大或格式錯誤";
    }
    photos.push({ mimeType, data });
  }

  if (styles.length === 0 && photos.length === 0) return "請至少選擇一種旅行方式，或上傳喜歡的旅遊照片";

  return {
    days,
    budget,
    currency: typeof b.currency === "string" && b.currency ? b.currency : "TWD",
    companions: b.companions.trim().slice(0, 50),
    styles,
    departure: typeof b.departure === "string" ? b.departure.trim().slice(0, 50) : "",
    month,
    notes: typeof b.notes === "string" ? b.notes.trim().slice(0, 300) : "",
    photos,
  };
}

function buildPrompt(r: RecommendRequest) {
  return `你是一位專業的旅遊規劃顧問。請根據以下使用者條件，推薦 3 個最適合的旅遊目的地（國家 + 具體城市或地區），並依適合程度由高到低排序。

使用者條件：
- 旅遊天數：${r.days} 天
- 總經費（每人）：${r.budget} ${r.currency}
- 旅伴：${r.companions}
- 喜歡的旅遊方式：${r.styles.length ? r.styles.join("、") : "未選擇（請以照片判斷）"}
- 出發地：${r.departure || "台灣"}
- 預計出發月份：${r.month ? `${r.month} 月` : "還沒決定"}
- 其他需求：${r.notes || "無"}
${
  r.photos.length
    ? `
使用者另外附上 ${r.photos.length} 張「喜歡的旅遊照片」（在這段文字之後）。請仔細觀察照片中的景觀類型（海、山、城市、古蹟…）、氛圍（熱鬧或寧靜）、色調、季節與活動，推論他偏好的旅行風格，並把它當成推薦的重要依據：推薦的地點要能讓他體驗到相似的景色或感受。請在 photoInsight 欄位說明你從照片看出了什麼，以及它如何影響推薦。照片可能不是旅遊照，若看不出旅行偏好就如實說明，並以其他條件為主。
`
    : `
使用者沒有上傳照片，photoInsight 請留空字串。
`
}
請注意：
1. 經費要包含機票、住宿、餐飲與交通，推薦需實際可行。
2. 天數要合理，避免飛行時間過長而行程太趕。
3. 考慮旅伴類型（例如帶小孩、長輩、情侶）的需求。
4. 每日行程的天數要與使用者的旅遊天數一致（超過 7 天可合併描述）。
${
  r.month
    ? `5. 出發月份是 ${r.month} 月：請優先推薦這個月份氣候合適、值得去的地方，避開雨季、颱風或極端天候；預估花費要反映該月的旺淡季價格；若有當月限定的祭典、花季或活動，請寫進亮點或行程，並在 reason 說明為什麼 ${r.month} 月適合去。`
    : `5. 使用者還沒決定出發月份：請在 bestSeason 說明最推薦的月份。`
}
6. 除了 photoWikiTitles 必須是英文維基百科的條目標題（例如 "Fushimi Inari-taisha"、"Kyoto"），其餘全部使用繁體中文回答。`;
}

type GeminiResult = {
  summary: string;
  recommendations: (Record<string, unknown> & { photoWikiTitles?: unknown })[];
};

/** 依 Gemini 給的維基百科條目名稱，替每個推薦地點加上照片 */
async function attachPhotos(result: GeminiResult) {
  const recs = Array.isArray(result.recommendations) ? result.recommendations : [];
  const groups = recs.map((r) =>
    Array.isArray(r.photoWikiTitles) ? r.photoWikiTitles.filter((t): t is string => typeof t === "string").slice(0, 3) : [],
  );
  const photos = await findPlacePhotos(groups);
  return {
    ...result,
    recommendations: recs.map((r, i) => {
      const rec = { ...r, photo: photos[i] };
      delete rec.photoWikiTitles; // 只供後端查照片用，不回傳前端
      return rec;
    }),
  };
}

export async function POST(request: Request) {
  // BYOK：金鑰由使用者在前端設定，透過 header 帶進來；伺服器不保存、不記錄
  const apiKey = request.headers.get("x-gemini-api-key")?.trim();
  if (!apiKey) {
    return Response.json({ error: "請先在設定中輸入你的 Gemini API 金鑰" }, { status: 401 });
  }
  if (apiKey.length > 200 || !/^[\x21-\x7e]+$/.test(apiKey)) {
    return Response.json({ error: "API 金鑰格式不正確，請重新設定" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const input = validate(body);
  if (typeof input === "string") {
    return Response.json({ error: input }, { status: 400 });
  }

  const payload = JSON.stringify({
    contents: [
      {
        role: "user",
        parts: [
          { text: buildPrompt(input) },
          ...input.photos.map((p) => ({ inlineData: { mimeType: p.mimeType, data: p.data } })),
        ],
      },
    ],
    generationConfig: {
      temperature: 0.8,
      responseMimeType: "application/json",
      responseSchema,
      // 降低推理深度：回應速度快很多，推薦品質實測差異不大
      thinkingConfig: { thinkingLevel: "low" },
    },
  });

  let lastError = "分析時發生錯誤，請稍後再試";

  for (const { name: model, timeoutMs } of MODELS) {
    const started = Date.now();
    try {
      const res = await fetch(geminiUrl(model), {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: payload,
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (!res.ok) {
        const detail = await res.text();
        console.error(`Gemini API error [${model}]:`, res.status, detail.slice(0, 300));
        if (res.status === 401 || res.status === 403 || /API_KEY_INVALID|API key not valid/i.test(detail)) {
          return Response.json({ error: "Gemini API 金鑰無效或沒有權限，請到設定重新輸入" }, { status: 401 });
        }
        if (res.status === 429) {
          return Response.json({ error: "這把金鑰的使用額度已達上限，請稍後再試或更換金鑰" }, { status: 429 });
        }
        if (isRetryable(res.status)) {
          lastError = "Gemini 目前使用量過高，請稍後再試";
          continue;
        }
        return Response.json({ error: `Gemini API 呼叫失敗 (${res.status})` }, { status: 502 });
      }

      const data = await res.json();
      const text: string | undefined = data?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text ?? "")
        .join("");
      if (!text) {
        lastError = "Gemini 沒有回傳內容，請再試一次";
        continue;
      }

      console.log(`Gemini [${data.modelVersion ?? model}] ${((Date.now() - started) / 1000).toFixed(1)}s`);
      return Response.json(await attachPhotos(JSON.parse(text)));
    } catch (err) {
      const timedOut = err instanceof DOMException && err.name === "TimeoutError";
      console.error(`Gemini ${timedOut ? "timeout" : "error"} [${model}]:`, timedOut ? `${timeoutMs}ms` : err);
      lastError = timedOut ? "Gemini 回應逾時，請稍後再試" : "分析時發生錯誤，請稍後再試";
    }
  }

  return Response.json({ error: lastError }, { status: 503 });
}
