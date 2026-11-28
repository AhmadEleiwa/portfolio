import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { getPublicPortfolioState } from "@/lib/content/service";
import { buildThemeCssText } from "@/lib/theme/css";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

function getBaseUrl(): URL | undefined {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return undefined;
  try {
    return new URL(raw);
  } catch {
    return undefined;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const { content } = await getPublicPortfolioState();
  const { seo, name, photoUrl } = content.site;

  return {
    metadataBase: getBaseUrl(),
    title: seo.title,
    description: seo.description,
    authors: [{ name }],
    openGraph: {
      title: seo.title,
      description: seo.description,
      type: "website",
      siteName: name,
      ...(photoUrl ? { images: [{ url: photoUrl, alt: name }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
    },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { activeTheme, pairedTheme } = await getPublicPortfolioState();
  const themeCss = buildThemeCssText(activeTheme, pairedTheme);

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <style id="portfolio-theme-vars" dangerouslySetInnerHTML={{ __html: themeCss }} />
        {pairedTheme ? (
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(){try{var v=localStorage.getItem('visitor-theme-mode');if(v==='paired'){document.documentElement.setAttribute('data-visitor-theme','paired');}}catch(e){}})();`,
            }}
          />
        ) : null}
      </head>
      <body className="min-h-full bg-[var(--bg)] text-[var(--text)] antialiased selection:bg-[var(--inverse-bg)] selection:text-[var(--inverse-text)]">
        {children}
      </body>
    </html>
  );
}
