import type { Metadata, Viewport } from "next";
import "@fontsource/bangers/latin-400.css";
import "@fontsource-variable/plus-jakarta-sans/wght.css";
import "./globals.css";
import { SITE } from "@/lib/config";
import MetaPixel from "@/components/MetaPixel";

export const metadata: Metadata = {
  title: "KidVerse Comics | Your child becomes the superhero of their own comic book",
  description:
    "Send one photo and get a free cover preview. Your child's face, their name, their own superhero story, as a real comic book. Digital PDF or a printed booklet.",
  metadataBase: new URL(SITE.url),
  openGraph: {
    title: "KidVerse Comics",
    description: "Your child becomes the superhero of their own comic book. Free cover preview.",
    url: SITE.url,
    siteName: SITE.name,
    type: "website",
  },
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
        {children}
        <MetaPixel />
      </body>
    </html>
  );
}
