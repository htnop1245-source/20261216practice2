"use client";

import { useRef, useState } from "react";

export type UploadedPhoto = {
  id: string;
  name: string;
  dataUrl: string; // 預覽用
  mimeType: string; // 送給 API
  data: string; // base64（不含 data: 前綴）
};

export const MAX_PHOTOS = 3;
const MAX_EDGE = 1024; // 最長邊壓到 1024px，上傳快、分析也快
const ACCEPT = ["image/jpeg", "image/png", "image/webp"];

/** 在瀏覽器端縮圖並轉成 JPEG */
async function compress(file: File): Promise<UploadedPhoto> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("瀏覽器不支援圖片處理");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
  return {
    id: `${file.name}-${file.size}-${file.lastModified}`,
    name: file.name,
    dataUrl,
    mimeType: "image/jpeg",
    data: dataUrl.slice(dataUrl.indexOf(",") + 1),
  };
}

export default function PhotoUpload({
  value,
  onChange,
}: {
  value: UploadedPhoto[];
  onChange: (photos: UploadedPhoto[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function addFiles(files: FileList | File[]) {
    setError("");
    const list = Array.from(files);
    const valid = list.filter((f) => ACCEPT.includes(f.type));
    if (valid.length < list.length) setError("只支援 JPG、PNG、WebP 格式的照片");

    const room = MAX_PHOTOS - value.length;
    if (valid.length > room) setError(`最多上傳 ${MAX_PHOTOS} 張照片`);
    const picked = valid.slice(0, Math.max(0, room));
    if (picked.length === 0) return;

    setBusy(true);
    try {
      const compressed = await Promise.all(picked.map(compress));
      const existing = new Set(value.map((p) => p.id));
      onChange([...value, ...compressed.filter((p) => !existing.has(p.id))]);
    } catch {
      setError("有照片無法讀取，請換一張試試");
    } finally {
      setBusy(false);
    }
  }

  const full = value.length >= MAX_PHOTOS;

  return (
    <div>
      <div className="grid grid-cols-3 gap-3">
        {value.map((p) => (
          <div key={p.id} className="group relative aspect-square overflow-hidden bg-ink/5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.dataUrl} alt={p.name} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((x) => x.id !== p.id))}
              className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center bg-ink/80 text-sm text-paper transition hover:bg-coral"
              aria-label={`移除 ${p.name}`}
            >
              ×
            </button>
          </div>
        ))}

        {!full && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              addFiles(e.dataTransfer.files);
            }}
            className={`flex aspect-square flex-col items-center justify-center gap-2 border-2 border-dashed text-center transition ${
              value.length === 0 ? "col-span-3 aspect-auto py-10" : ""
            } ${dragging ? "border-coral bg-coral/5 text-coral" : "border-ink/20 text-ink/50 hover:border-ink hover:text-ink"}`}
          >
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M3 16.5V19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2.5M16.5 7.5 12 3m0 0L7.5 7.5M12 3v13.5" />
            </svg>
            <span className="text-sm font-medium">{busy ? "處理中…" : value.length === 0 ? "點選或拖曳照片到這裡" : "再加一張"}</span>
            {value.length === 0 && (
              <span className="text-xs text-ink/40">最多 {MAX_PHOTOS} 張 · JPG／PNG／WebP</span>
            )}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT.join(",")}
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files);
          e.target.value = ""; // 允許重新選同一張
        }}
      />

      {error && <p className="mt-2 text-sm text-coral-dark">{error}</p>}
    </div>
  );
}
