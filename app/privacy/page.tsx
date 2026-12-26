import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { GA4, PHOTO_PROMISE, PROMISES, SITE } from "@/lib/config";

const GA_ON = /^G-[A-Z0-9]{4,20}$/.test(GA4.measurementId);

export const metadata: Metadata = { title: "Privacy | KidVerse Comics", alternates: { canonical: "/privacy/" } };

export default function Privacy() {
  return (
    <LegalPage title="Privacy" updated="December 2026">
      <p>
        KidVerse Comics makes personalised comic books from a photo and a few details about a child. We know that is
        sensitive, so this page says plainly what we collect and what we do with it.
      </p>

      <h2>Our photo promise</h2>
      <p>
        <strong>{PHOTO_PROMISE}</strong>
      </p>

      <h2>Who this site is for</h2>
      <p>
        This site is for parents and guardians. Children should not use it on their own. Only a parent or guardian
        should upload a photo or place an order.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>Your child&apos;s photo.</li>
        <li>The details you type into the builder (for example the hero name and story choices).</li>
        <li>Your email address, so we can send the preview and the comic.</li>
        <li>If you ask us to tell you when a coming-soon book (like Super Dad) is ready: your email and which book. We keep this private and use it only to send you that one launch message. Ask us any time and we delete it.</li>
        <li>For printed booklets only: your delivery address, which you give on the Stripe payment page.</li>
      </ul>

      <h2>What we do with it</h2>
      <ul>
        <li>We use the photo and details only to make your comic.</li>
        <li>We use your email only to send your preview, your comic and messages about your order.</li>
        <li>We never sell your data. We never use your child&apos;s photo for ads, for training AI models, or to promote our site.</li>
        <li>We never show your child&apos;s photo or comic publicly unless you give us written permission first.</li>
      </ul>

      <h2>How long we keep the photo</h2>
      <p>
        The photo is deleted as soon as your comic is done: the copy on our computer and the copy in our storage. If
        the comic is not made (for example you do not order the full comic), the photo is deleted automatically
        after {PROMISES.photoDeleteDays} days. Email us at any time and we will delete your photo and your details
        straight away.
      </p>
      <p>
        Your free cartoon preview (never the photo) is also kept in the same private storage for the same{" "}
        {PROMISES.photoDeleteDays} days, so the order page can show it to you. Only the browser that placed the order
        can see it there.
      </p>

      <h2>Payments</h2>
      <p>
        Payments are handled by Stripe on its own secure page. We never see or store your card number. Stripe&apos;s own
        privacy policy applies to the information you give it.
      </p>

      <h2>Who else handles your data</h2>
      <ul>
        <li>Cloudflare hosts this website and stores uploaded photos for a short time.</li>
        <li>Stripe processes payments.</li>
        <li>For printed booklets, our print partner receives your name, delivery address and the finished booklet so it can be printed and posted.</li>
        <li>An email service delivers our messages to you.</li>
        <li>Meta (the company behind Facebook and Instagram) measures which of our ads lead to orders. See &quot;Cookies and ads&quot; below.</li>
        {GA_ON && <li>Google Analytics counts visits and orders so we can see how people find us. See &quot;Cookies and ads&quot; below.</li>}
      </ul>
      <p>We do not share your data with anyone else, except if the law requires it.</p>

      <h2>Your choices</h2>
      <p>
        You can ask us to show you what we hold about you, correct it, or delete it. Email{" "}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a> and we will reply within a few days.
      </p>

      <h2>Cookies and ads</h2>
      <p>
        We use the Meta Pixel so we can see which of our Facebook and Instagram ads lead to orders. It sets cookies on
        this site and tells Meta which pages you visit here. When you ask for a free preview or pay, we also send Meta a
        scrambled (hashed) copy of your email address, your internet address (IP), your browser type and, for a
        payment, the amount. Meta uses this to match the order to an ad.
      </p>
      <p>
        We never send Meta your child&apos;s photo, name, age or story choices. The private order page that shows your
        preview never loads the Pixel. If your browser sends a Global Privacy Control signal, we do not load the Pixel
        or send this information. You can also control ad tracking in your Facebook and Instagram ad settings.
      </p>

      {GA_ON && (
        <>
          <p>
            We also use Google Analytics, a free tool from Google, to count visits, see which pages people read and where
            they came from (for example a search or an Instagram post), and count free preview requests and payments. It
            sets cookies on this site with a random ID for your browser. We switch off Google&apos;s ad features for it, and
            we do not send Google the part of page addresses that can hold order details.
          </p>
          <p>
            We never send Google your child&apos;s photo, name, age or story choices, or your email address. For a payment
            we send only the amount, which product it was and a random payment ID. The private order page never loads
            Google Analytics. If your browser sends a Global Privacy Control signal, we do not load it or send it anything.
            You can also block it with Google&apos;s free opt-out browser add-on.
          </p>
        </>
      )}

      <h2>Reminder emails</h2>
      <p>
        If you got a free preview but have not paid, we may send up to three short reminders within the same{" "}
        {PROMISES.photoDeleteDays} days. Each one has a link to stop them.
      </p>

      <h2>Changes</h2>
      <p>If we change this page, we will update the date at the top.</p>
    </LegalPage>
  );
}
