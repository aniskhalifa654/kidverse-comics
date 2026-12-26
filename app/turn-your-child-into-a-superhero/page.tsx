import type { Metadata } from "next";
import GiftLanding from "@/components/GiftLanding";
import { PRICES, money } from "@/lib/config";

const PATH = "/turn-your-child-into-a-superhero/";
const TITLE = "Turn Your Child Into a Superhero in Their Own Comic Book";
const DESCRIPTION = `Turn your kid into a comic book superhero from one photo: their face, their name, their own hero name and story for their age (3 to 16). Free cover preview, full comic ${money(PRICES.digital)}.`;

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
      eyebrow="Superhero comic for kids, ages 3 to 16"
      title="Turn your child into a superhero"
      intro={[
        "Your kid already pretends to fly. Now they can see it: we draw your child as a comic book superhero, with their own face and hair, a hero name, a costume and a superpower.",
        "Send one photo and get a 7-page comic where your child saves the day, with a story written for their age. The cover preview is free, and you pay only if you love it.",
      ]}
      whyTitle="What makes it their own hero"
      why={[
        "Same face, same hair, same smile, drawn from one photo.",
        "Their own superpower and hero name. Pick the superpower and the story on the form, or let us choose.",
        "Stories for every age: gentle and funny for little ones, bigger adventures for older kids.",
        "Every hero wears their own badge (a star, bolt, flame or snowflake), not a famous hero's logo.",
      ]}
      faq={[
        {
          q: "What ages is it for?",
          a: "Ages 3 to 16. You pick the age on the form and see stories written for that age.",
        },
        {
          q: "Can I get just the superhero picture?",
          a: `Yes. The Hero Card is a picture of your child as a superhero for ${money(PRICES.heroCard)}. The full comic is ${money(PRICES.digital)}.`,
        },
        {
          q: "Can I order for brothers and sisters?",
          a: "Yes. Send one order for each child, with one photo of that child. Each child gets their own story and their own hero.",
        },
        {
          q: "Do I pay before I see anything?",
          a: "No. We email you the cover with your child as the hero, free. You pay only if you like it, on Stripe's secure page.",
        },
      ]}
    />
  );
}
