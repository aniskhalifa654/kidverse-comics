import type { Metadata, Viewport } from "next";
import "@fontsource/bangers/latin-400.css";
import "@fontsource-variable/plus-jakarta-sans/wght.css";
import "./globals.css";
import { PRICES, SITE } from "@/lib/config";
import MetaPixel from "@/components/MetaPixel";

export const metadata: Metadata = {
  title: "KidVerse Comics | Your child becomes the superhero of their own comic book",
  description:
    "Send one photo and get a free cover preview. Your child's face, their name, their own superhero story written for their age (3 to 16). Pay only if you love it.",
  metadataBase: new URL(SITE.url),
  openGraph: {
    title: "KidVerse Comics",
    description: "Your child becomes the superhero of their own comic book. Free cover preview.",
    url: SITE.url,
    siteName: SITE.name,
    type: "website",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "KidVerse Comics: your child is the superhero of their own comic" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "KidVerse Comics",
    description: "Your child becomes the superhero of their own comic book. Free cover preview.",
    images: ["/og.jpg"],
  },
};

/** Facts for search engines. Prices only, no ratings or review counts. */
const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Personalized superhero comic book",
  brand: { "@type": "Brand", name: SITE.name },
  description: "A comic book starring your child as the superhero, made from one photo. Free cover preview before you pay.",
  image: `${SITE.url}/og.jpg`,
  offers: [
    { "@type": "Offer", name: "Full Digital Comic (PDF)", price: PRICES.digital.toFixed(2), priceCurrency: "USD", availability: "https://schema.org/InStock", url: SITE.url },
    { "@type": "Offer", name: "Hero Card (PNG)", price: PRICES.heroCard.toFixed(2), priceCurrency: "USD", availability: "https://schema.org/InStock", url: SITE.url },
  ],
};

export const viewport: Viewport = {
  themeColor: "#020617",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
        {children}
        <MetaPixel />
      </body>
    </html>
  );
}
