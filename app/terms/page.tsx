import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { PRICES, PROMISES, SITE, money } from "@/lib/config";

export const metadata: Metadata = { title: "Terms | KidVerse Comics" };

export default function Terms() {
  return (
    <LegalPage title="Terms" updated="December 2026">
      <p>
        These are the rules for buying from KidVerse Comics. By placing an order you agree to them. Orders must be placed
        by a parent or guardian aged 18 or over.
      </p>

      <h2>What you get</h2>
      <ul>
        <li>A free cover preview, sent by email within {PROMISES.previewHours} hours of your order.</li>
        <li>If you like it and pay, the full comic as a PDF by email within {PROMISES.comicHours} hours of payment.</li>
        <li>
          Optional printed booklet, delivered in the United States only. It is printed and posted by our print partner and
          arrives {PROMISES.printedArrives}. The dates we show are estimates, not promises. The PDF still comes by email
          within {PROMISES.comicHours} hours of payment.
        </li>
      </ul>

      <h2>Prices</h2>
      <p>
        Hero Card {money(PRICES.heroCard)}, Digital comic {money(PRICES.digital)}, Printed booklet{" "}
        {money(PRICES.printed)} (free US shipping, or {money(PRICES.expressShipping)} for express shipping, chosen at checkout). Prices are in US dollars. Promo codes work only where they say so.
        Taxes, if any apply, are shown at checkout.
      </p>

      <h2>Your photo and your permission</h2>
      <p>
        You confirm you are the child&apos;s parent or legal guardian, or have their parent&apos;s permission, to upload
        the photo. Only upload a photo of one child that you have the right to use. See our <a href="/privacy/">Privacy page</a> for how we handle it.
      </p>

      <h2>AI-made art</h2>
      <p>
        Comics are made with AI tools and then checked by us. Faces and details may not look exactly like your child.
        That is why you see a free preview first.
      </p>

      <h2>Refunds and fixes</h2>
      <ul>
        <li>The preview is free, so you can decide before you pay.</li>
        <li>If your finished comic is not what the preview promised, email us within 14 days. We will fix it or refund you.</li>
        <li>If we cannot deliver your comic, we will refund you in full.</li>
        <li>Printed booklets that arrive damaged or wrong: email us with a photo within 30 days and we will reprint or refund.</li>
        <li>Because each comic is made for one child, we cannot refund a finished comic only because you changed your mind.</li>
      </ul>

      <h2>Who owns what</h2>
      <p>
        The comic you pay for is yours to keep, print and share with family and friends for personal use. You may not sell it.
        We may not use it publicly without your written permission. The KidVerse Comics name and site design belong to us.
      </p>

      <h2>Liability</h2>
      <p>
        We will do our best to deliver what we promised. To the extent the law allows, our responsibility for any order
        is limited to the amount you paid for it.
      </p>

      <h2>Changes</h2>
      <p>
        We may update these terms. The version on this page when you place your order applies to that order. Questions:{" "}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>
    </LegalPage>
  );
}
