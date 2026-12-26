import type { Metadata } from "next";
import GiftLanding from "@/components/GiftLanding";
import { PRICES, PROMISES, money } from "@/lib/config";

const PATH = "/custom-comic-book-from-photo/";
const TITLE = "Custom Comic Book From a Photo of Your Child";
const DESCRIPTION = `Make a custom comic book from one photo of your child. We draw them as the superhero of a 7-page story for their age. Free cover preview, full PDF comic ${money(PRICES.digital)}.`;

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
      eyebrow="Custom comic book for kids"
      title="A custom comic book made from one photo"
      intro={[
        "You don't need to draw, write or design anything. Upload one clear photo of your child, type their first name and age, and we make a custom comic book with them as the superhero.",
        "We draw their face in comic style on every page, from the cover to The End. You see the cover free first, and pay only if you love it.",
      ]}
      whyTitle="Tips for the best photo"
      why={[
        "Daylight or a bright room, with the face clearly seen and looking at the camera, from the chest up.",
        "Only your child in the photo, sharp and not blurry. No hat, sunglasses, face paint or filters.",
        "A natural smile, so we can copy their teeth, freckles and glasses.",
        "Any phone photo works, iPhone photos too.",
        `Your photo is deleted within ${PROMISES.photoDeleteDays} days and never used for anything else.`,
      ]}
      faq={[
        {
          q: "What happens to my child's photo?",
          a: `We use it only to make your comic. It is never sent to ChatGPT, Gemini or any outside AI company, and it is deleted as soon as your comic is done, always within ${PROMISES.photoDeleteDays} days.`,
        },
        {
          q: "How long does it take?",
          a: `The free cover preview comes by email within ${PROMISES.previewHours} hours. After you pay, the full comic arrives as a PDF within ${PROMISES.comicHours} hours.`,
        },
        {
          q: "What is inside?",
          a: "7 pages: the cover with your child's name, a page with your own message, 3 full comic pages with 12 panels, The End page, and a Hero Zone puzzle page made for your child's age.",
        },
        {
          q: "Who can order?",
          a: "A parent or guardian aged 18 or over, with a photo of their own child.",
        },
      ]}
    />
  );
}

