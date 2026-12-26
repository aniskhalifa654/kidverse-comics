import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SITE } from "@/lib/config";
import { GOOGLE_SITE_VERIFICATION, ORGANIZATION_LD, WEBSITE_LD, jsonLd } from "@/lib/seo";
import MetaPixel from "@/components/MetaPixel";
import GoogleAnalytics from "@/components/GoogleAnalytics";

// Fonts are served from this site and preloaded, with a size-matched fallback, so the page does not jump when they load.
const bangers = localFont({ src: "./fonts/bangers-latin-400-normal.woff2", weight: "400", display: "swap", variable: "--font-bangers" });
const jakarta = localFont({
  src: "./fonts/plus-jakarta-sans-latin-wght-normal.woff2",
  weight: "200 800",
  display: "swap",
  variable: "--font-jakarta",
});

const TITLE = "Personalized Superhero Comic Book for Kids | KidVerse Comics";
const DESCRIPTION =
  "Turn your child into the superhero of their own comic book. Send one photo, get a free cover preview, and pay only if you love it. A personalized gift for birthdays, ages 3 to 16.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  metadataBase: new URL(SITE.url),
  ...(GOOGLE_SITE_VERIFICATION ? { verification: { google: GOOGLE_SITE_VERIFICATION } } : {}),
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: SITE.url,
    siteName: SITE.name,
    type: "website",
    locale: "en_US",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "KidVerse Comics: your child is the superhero of their own comic" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#020617",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bangers.variable} ${jakarta.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ORGANIZATION_LD, WEBSITE_LD) }} />
        {children}
        <MetaPixel />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
