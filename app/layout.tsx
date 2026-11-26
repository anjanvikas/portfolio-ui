import type { Metadata } from "next";
import { Outfit, Caveat, Newsreader, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { defaultOGImage, siteURL } from "@/lib/og";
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
  // Handwriting is accent text; keep it off the critical path so the LCP
  // headline/image get the bandwidth. Swaps in with an adjusted fallback.
  preload: false,
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
  // Body serif is only used on blog, projects index and contact; the home hero
  // renders in Outfit/Caveat, so don't spend an above-the-fold preload on it.
  preload: false,
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
  // Mono labels are small meta text, never the LCP element.
  preload: false,
});

const origin = siteURL();
const homepageOGImage = defaultOGImage();

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: "Anjan Vikas Reddy",
  description: "Portfolio of Anjan Vikas Reddy — engineer, builder, writer.",
  openGraph: {
    type: "website",
    url: origin,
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
