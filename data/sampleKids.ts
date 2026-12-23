/**
 * The sample kids shown in the "Sample comics" section.
 * Their photos were made with AI to show the process. They are NOT real customers and NOT real children.
 * Every comic picture here was made by the real KidVerse pipeline (the same one that makes customer orders).
 * Pictures live in /public/samples/<folder>/.
 * Never put a real customer's child here without the parent's written permission.
 * The book's message page is left out on purpose (it holds the parent's personal note).
 */

export type SamplePage = { src: string; label: string; caption: string };

export type SampleKid = {
  id: string;
  name: string;
  age: number;
  photo: string;
  hero: string;
  heroName: string;
  /** Only for kids with a full sample book. */
  title?: string;
  tone: string;
  blurb: string;
  facts: string[];
  /** Full book pages in order. Empty = this kid shows only the photo and the hero card. */
  pages: SamplePage[];
};

const E = "/samples/ethan";

const O = "/samples/oliver";

export const SAMPLE_KIDS: SampleKid[] = [
  {
    id: "oliver",
    name: "Oliver",
    age: 5,
    photo: `${O}/photo.webp`,
    hero: "/preview/oliver-hero.webp",
    heroName: "Nova Star",
    title: "Nova Star and the Stolen Dreams",
    tone: "Ages 3 to 5 • Gentle, simple and funny",
    blurb: "A short, gentle adventure for little ones, with Oliver as the hero from the cover to the last page.",
    facts: ["Story written for ages 3 to 5", "Short words, big pictures", "Same face from the cover to the end"],
    pages: [
      { src: `${O}/cover.webp`, label: "Cover", caption: "The cover: Nova Star and the Stolen Dreams, starring Oliver." },
      { src: `${O}/page-3.webp`, label: "Story", caption: "A story page from Oliver's book." },
      { src: `${O}/page-4.webp`, label: "Story", caption: "Another story page from Oliver's book." },
      { src: `${O}/the-end.webp`, label: "The end", caption: "The end page, starring Oliver." },
    ],
  },
  {
    id: "ethan",
    name: "Ethan",
    age: 12,
    photo: `${E}/photo.webp`,
    hero: `${E}/hero.webp`,
    heroName: "Cyber Kid",
    title: "Cyber Kid and the Moon Meltdown",
    tone: "Ages 9 to 12 • Action and heart",
    blurb:
      "Professor Astro-Naught’s Star Engine is cracking the moon apart. Ethan has ten minutes to stop it, and in the end the villain needs saving too.",
    facts: ["Power: flight, lightning and a Robo-Drone", "Villain: Professor Astro-Naught", "Lesson: fixing mistakes is what counts"],
    pages: [
      { src: `${E}/cover.webp`, label: "Cover", caption: "The cover: Cyber Kid and the Moon Meltdown, starring Ethan." },
      { src: `${E}/page-1.webp`, label: "Page 1", caption: "Night patrol. The moon starts to crack, and Ethan flies in." },
      { src: `${E}/page-2.webp`, label: "Page 2", caption: "Drones attack. Ethan reaches the Professor’s machine." },
      { src: `${E}/page-3.webp`, label: "Page 3", caption: "Ethan grabs the crystal, saves the Professor, and the moon is whole again." },
      { src: `${E}/the-end.webp`, label: "The end", caption: "The end: Ethan will return!" },
      { src: `${E}/hero-zone.webp`, label: "Hero Zone", caption: "Hero Zone: a puzzle and activity page made for the child’s age." },
    ],
  },
  {
    id: "emma",
    name: "Emma",
    age: 13,
    photo: "/samples/emma/photo.webp",
    hero: "/samples/emma/hero.webp",
    heroName: "Emma’s Hero Card",
    tone: "Hero Card • A collectible picture of your child as a hero",
    blurb:
      "Red hair, freckles and that smile: one photo becomes Emma’s own superhero. Every comic stars a hero like this, and you can also get just the Hero Card.",
    facts: ["Same face as the photo", "Comes as a picture file (PNG)", "Great as a phone wallpaper or a print"],
    pages: [],
  },
];
