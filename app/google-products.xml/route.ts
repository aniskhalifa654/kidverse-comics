/**
 * Product feed for Google Merchant Center free listings (the free "Shopping" tab results). No ads, no cost.
 * In Merchant Center: Products > Add products > Add from a file > "Enter a link to your file", and paste
 *   https://kidversecomics.com/google-products.xml   (Merchant Center then fetches it once a day).
 * Only the real Kids comic, at its real price, with true facts. Google's ban on PDF/e-books is for Shopping ADS only;
 * its policy page says it does not apply to free listings.
 */
import { PRICES, PROMISES, SITE } from "@/lib/config";

export const dynamic = "force-static";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const ITEMS = [
  {
    id: "kv-digital-comic",
    title: "Personalized Superhero Comic Book for Kids, Digital PDF (Ages 3 to 16)",
    description:
      `A 7-page digital comic book (PDF, emailed) starring your child as the superhero, drawn from one photo, with their name ` +
      `and a story written for their age (3 to 16). Includes a cover, a page with your own message, 3 full story pages, ` +
      `The End page and a Hero Zone puzzle page. Letter size, so you can print it at home. Get a free cover preview first ` +
      `and pay only if you love it. The PDF arrives by email within ${PROMISES.comicHours} hours of payment. Digital only, no printed book is shipped.`,
    link: `${SITE.url}/custom-comic-book-from-photo/`,
    image: `${SITE.url}/samples/ethan/cover.webp`,
    extraImages: [`${SITE.url}/samples/ethan/page-1.webp`, `${SITE.url}/samples/oliver/cover.webp`],
    price: PRICES.digital,
  },
];

export function GET(): Response {
  const items = ITEMS.map(
    (p) => `    <item>
      <g:id>${esc(p.id)}</g:id>
      <g:title>${esc(p.title)}</g:title>
      <g:description>${esc(p.description)}</g:description>
      <g:link>${esc(p.link)}</g:link>
      <g:image_link>${esc(p.image)}</g:image_link>
${p.extraImages.map((u) => `      <g:additional_image_link>${esc(u)}</g:additional_image_link>`).join("\n")}
      <g:availability>in_stock</g:availability>
      <g:price>${p.price.toFixed(2)} USD</g:price>
      <g:condition>new</g:condition>
      <g:brand>${esc(SITE.name)}</g:brand>
      <g:identifier_exists>no</g:identifier_exists>
      <g:google_product_category>784</g:google_product_category>
      <g:product_type>Books &gt; Comic books &gt; Personalized digital comic</g:product_type>
      <g:shipping>
        <g:country>US</g:country>
        <g:service>Email delivery (digital PDF)</g:service>
        <g:price>0.00 USD</g:price>
      </g:shipping>
    </item>`,
  ).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${esc(SITE.name)}</title>
    <link>${esc(SITE.url)}/</link>
    <description>${esc(SITE.name)} products</description>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
