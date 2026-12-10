import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Noto_Serif_SC } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BackgroundPattern } from "@/components/BackgroundPattern";
import { ParticleField } from "@/components/ParticleField";
import { MusicPlayer } from "@/components/MusicPlayer";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

// 编辑部杂志风标题字体（中文衬线）。中文按 unicode-range 自动子集化，
// 关闭 preload 避免整包预加载，浏览器按需拉取所需字形。
const notoSerif = Noto_Serif_SC({
  variable: "--font-serif",
  weight: ["400", "600", "700", "900"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "Giles博客",
    template: "%s - Giles博客",
  },
  description: "分享经济解读、市场分析和教学内容",
  keywords: ["交易", "经济解读", "市场分析", "教学", "博客"],
  authors: [{ name: "Giles" }],
  openGraph: {
    type: "website",
    locale: "zh_CN",
    siteName: "Giles博客",
  },
};

// 在首次绘制前设置 data-theme，避免刷新时主题闪烁
const themeInitScript = `(function(){try{var t=localStorage.getItem('theme');if(t!=='dark'&&t!=='light'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`;

// 站点级结构化数据（WebSite）
const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Giles博客",
  url: "https://gilesbk.icu",
  description: "分享经济解读、市场分析和教学内容",
  inLanguage: "zh-CN",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="zh-CN"
      data-theme="light"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} ${notoSerif.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body
        style={{
          fontFamily:
            "var(--font-inter), 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif",
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
        }}
      >
        <BackgroundPattern />
        <ParticleField />
        <Navbar />
        <main className="main-content">{children}</main>
        <Footer />
        <MusicPlayer />
      </body>
    </html>
  );
}
