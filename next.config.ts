import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 允許用區網 IP 開啟開發伺服器（否則前端 JS 會被擋，按鈕無法點選）
  allowedDevOrigins: ["192.168.68.56"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
