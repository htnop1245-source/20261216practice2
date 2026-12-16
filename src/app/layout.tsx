import type { Metadata } from "next";
import { Noto_Sans_TC } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SettingsProvider } from "@/components/Settings";

// 思源黑體（Noto Sans TC 與 Source Han Sans 為同一套字體）
const notoSans = Noto_Sans_TC({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
});

export const metadata: Metadata = {
  title: "旅途選擇器｜下一趟旅程，從這裡決定",
  description: "輸入天數、經費、旅伴與喜好，找到最適合你的國家與城市。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant" className={`${notoSans.variable} h-full scroll-smooth scroll-pt-20 antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <SettingsProvider>
          <Header />
          <div className="flex flex-1 flex-col">{children}</div>
          <Footer />
        </SettingsProvider>
      </body>
    </html>
  );
}
