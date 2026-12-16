"use client";

import { useSyncExternalStore } from "react";

// 使用者自行提供的 Gemini API Key（BYOK），只存在瀏覽器的 localStorage
const STORAGE_KEY = "trip-selector:gemini-api-key";

const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  // 其他分頁修改時也同步
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function getApiKey() {
  return getSnapshot();
}

export function setApiKey(value: string) {
  const v = value.trim();
  if (v) localStorage.setItem(STORAGE_KEY, v);
  else localStorage.removeItem(STORAGE_KEY);
  listeners.forEach((l) => l());
}

export function useApiKey() {
  // 伺服器端渲染時一律視為尚未設定，避免 hydration 不一致
  return useSyncExternalStore(subscribe, getSnapshot, () => "");
}

export function maskKey(key: string) {
  if (key.length <= 8) return "••••••••";
  return `${key.slice(0, 4)}••••••••${key.slice(-4)}`;
}
