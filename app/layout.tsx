import type { Metadata } from "next";
import { Outfit, Caveat, Newsreader, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

// Dark mode is disabled site-wide (forced light). This script actively strips
// any stale `dark` class/localStorage choice from a prior visit so returning
// visitors don't get stuck in dark mode. Kept inline so it runs before paint.
const themeScript = `(function(){try{document.documentElement.classList.remove('dark');localStorage.removeItem('theme')}catch(e){}})();`;

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  display: "swap",
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteURL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const homepageOGImage =
  process.env.NEXT_PUBLIC_HOMEPAGE_OG_URL ?? `${siteURL}/og-home.png`;

export const metadata: Metadata = {
  metadataBase: new URL(siteURL),
  title: "Anjan Vikas Reddy",
  description: "Portfolio of Anjan Vikas Reddy — engineer, builder, writer.",
  openGraph: {
    type: "website",
    url: siteURL,
    siteName: "Anjan Vikas Reddy",
    title: "Anjan Vikas Reddy",
    description: "Portfolio of Anjan Vikas Reddy — engineer, builder, writer.",
    images: [{ url: homepageOGImage, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Anjan Vikas Reddy",
    description: "Portfolio of Anjan Vikas Reddy — engineer, builder, writer.",
    images: [homepageOGImage],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${outfit.variable} ${caveat.variable} ${newsreader.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
