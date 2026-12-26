import type { Metadata } from "next";
import GiftLanding from "@/components/GiftLanding";
import { PRICES, PROMISES, money } from "@/lib/config";

const PATH = "/personalized-birthday-gift-for-kids/";
const TITLE = "Personalized Birthday Gift for Kids: Their Own Superhero Comic Book";
const DESCRIPTION = `A birthday gift starring the birthday kid: a personalized superhero comic book made from one photo, with your own birthday message inside. Free cover preview, full comic ${money(PRICES.digital)}.`;

export const metadata: Metadata = {
  title: `${TITLE} | KidVerse Comics`,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, url: PATH, type: "website", images: [{ url: "/og.jpg", width: 1200, height: 630 }] },
};

export default function Page() {
  return (
    <GiftLanding
      path={PATH}
      eyebrow="Birthday gift idea, ages 3 to 16"
      title="A birthday gift where your child is the superhero"
      intro={[
        "Most birthday gifts get opened and forgotten. A comic book where the birthday kid is the hero, with their own face and their own name on the cover, is one they keep coming back to.",
        "Send one photo and we draw your child as the superhero of a 7-page comic, with a story written for their age. You can write your own birthday message on the message page. See the cover free, and pay only if you love it.",
      ]}
      whyTitle="Why it works as a birthday gift"
      why={[
        "It is made for one child only: their face, their name, their own hero story.",
        "Add your own birthday message on the message page inside the book.",
        `It is digital, so no shipping wait: the free cover comes within ${PROMISES.previewHours} hours and the full comic within ${PROMISES.comicHours} hours of payment.`,
        "Print it at home on letter paper, or show it on a tablet at the party.",
      ]}
      faq={[
        {
          q: "Will it be ready in time for the birthday?",
          a: `The free cover preview arrives by email within ${PROMISES.previewHours} hours of your order. After you pay, the full comic arrives as a PDF within ${PROMISES.comicHours} hours. Order at least two days before the birthday to be safe.`,
        },
        {
          q: "Can I write a birthday message inside?",
          a: "Yes. The comic has a page with your own message. If you leave it empty, we add a short \"You are our hero\" note.",
        },
        {
          q: "What if the face does not look right?",
          a: "Then don't pay. The cover preview is free, so you see it before you spend anything. If the finished comic is not what the preview showed, email us within 14 days and we will fix it or refund you.",
        },
        {
          q: "Is it a printed book?",
          a: "Right now it is a PDF you get by email, letter size, so you can print it at home or at a print shop. We do not sell printed books yet.",
        },
      ]}
    />
  );
}
