// 依英文維基百科條目名稱，查詢條目的代表照片（不需要 API 金鑰）
// 文件：https://www.mediawiki.org/wiki/Extension:PageImages

export type PlacePhoto = {
  src: string;
  pageUrl: string; // 維基百科條目，作為出處連結
  title: string;
};

const API = "https://en.wikipedia.org/w/api.php";
// Wikimedia 要求自動化請求附上可辨識的 User-Agent
const USER_AGENT = "TripSelector/1.0 (Next.js travel recommendation demo)";
const TIMEOUT_MS = 6_000;

type WikiPage = {
  title: string;
  missing?: boolean;
  fullurl?: string;
  pageimage?: string;
  thumbnail?: { source: string };
};

type WikiResponse = {
  query?: {
    normalized?: { from: string; to: string }[];
    redirects?: { from: string; to: string }[];
    pages?: WikiPage[];
  };
};

/** 只接受照片（排除地圖、國旗、標誌等 SVG / PNG） */
function isPhoto(page: WikiPage) {
  return !!page.thumbnail?.source && /\.jpe?g$/i.test(page.pageimage ?? "");
}

/**
 * 每組候選名稱依序嘗試，回傳第一個有照片的結果。
 * 例：[["Fushimi Inari-taisha", "Kyoto"], ["Osaka Castle", "Osaka"]]
 */
export async function findPlacePhotos(candidateGroups: string[][]): Promise<(PlacePhoto | null)[]> {
  const titles = [...new Set(candidateGroups.flat().map((t) => t.trim()).filter(Boolean))].slice(0, 50);
  if (titles.length === 0) return candidateGroups.map(() => null);

  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    redirects: "1",
    prop: "pageimages|info",
    inprop: "url",
    piprop: "thumbnail|name",
    pithumbsize: "1200",
    titles: titles.join("|"),
  });

  let data: WikiResponse;
  try {
    const res = await fetch(`${API}?${params}`, {
      headers: { "User-Agent": USER_AGENT, "Api-User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
  } catch (err) {
    // 找不到照片不影響推薦結果，卡片會改用純色樣式
    console.error("Wikipedia photo lookup failed:", err);
    return candidateGroups.map(() => null);
  }

  const q = data.query ?? {};
  const normalized = new Map(q.normalized?.map((n) => [n.from, n.to]));
  const redirects = new Map(q.redirects?.map((r) => [r.from, r.to]));
  const pages = new Map(q.pages?.filter((p) => !p.missing).map((p) => [p.title, p]));

  function lookup(title: string): PlacePhoto | null {
    let t = title.trim();
    t = normalized.get(t) ?? t;
    t = redirects.get(t) ?? t;
    const page = pages.get(t);
    if (!page || !isPhoto(page)) return null;
    return { src: page.thumbnail!.source, pageUrl: page.fullurl ?? "", title: page.title };
  }

  return candidateGroups.map((group) => {
    for (const title of group) {
      const photo = lookup(title);
      if (photo) return photo;
    }
    return null;
  });
}
