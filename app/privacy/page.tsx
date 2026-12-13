import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { PHOTO_PROMISE, PROMISES, SITE } from "@/lib/config";

export const metadata: Metadata = { title: "Privacy | KidVerse Comics" };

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
        <li>For printed booklets only: your name, delivery address and phone number, which you give on the Stripe payment page. The delivery company needs the phone number.</li>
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
        <li>For printed booklets, our print partner (Lulu) receives your name, delivery address, phone number and the finished booklet so it can be printed and posted.</li>
        <li>An email service delivers our messages to you.</li>
      </ul>
      <p>We do not share your data with anyone else, except if the law requires it.</p>

      <h2>Your choices</h2>
      <p>
        You can ask us to show you what we hold about you, correct it, or delete it. Email{" "}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a> and we will reply within a few days.
      </p>

      <h2>Cookies</h2>
      <p>This site does not use advertising cookies or trackers.</p>

      <h2>Changes</h2>
      <p>If we change this page, we will update the date at the top.</p>
    </LegalPage>
  );
}
