/**
 * The four sample comics shown on the homepage.
 *
 * IMPORTANT, in plain words:
 * - Only the KIDS edition is a real product today. The other three are "coming soon" samples.
 * - The art here is drawn by code (see components/ComicArt.tsx), so the flipbook works with no image files.
 *   When you have real comic pages from your pipeline, put the images in /public/samples/ and set
 *   `pageImages` on a sample. The flipbook will then show your images instead of the drawn art.
 */

export type EditionId = "kids" | "dad" | "teacher" | "grandparent";

export type SceneId =
  | "kid-cover"
  | "kid-treehouse"
  | "kid-boots"
  | "kid-drone"
  | "kid-return"
  | "dad-cover"
  | "dad-kitchen"
  | "dad-garage"
  | "dad-monster"
  | "dad-school"
  | "teacher-cover"
  | "teacher-fog"
  | "teacher-marker"
  | "teacher-rocket"
  | "teacher-fair"
  | "gp-cover"
  | "gp-workshop"
  | "gp-parade"
  | "gp-icecream";

export type ArtStyle = "saturday" | "silver" | "modern" | "golden";
export type HeroVariant = "kid" | "dad" | "teacher" | "grandparent";

export type Palette = {
  sky1: string;
  sky2: string;
  ground: string;
  suit: string;
  suit2: string;
  accent: string;
  boot: string;
  ink: string;
  paper: string;
  pop: string;
};

export type BubbleTail = "bl" | "br" | "tl" | "tr";

export type Bubble = {
  text: string;
  /** Who is talking. Shown small above the words. */
  speaker?: string;
  /** Position as percent of the page (left, top) and width as percent. */
  x: number;
  y: number;
  w: number;
  tail: BubbleTail;
  /** "shout" = jagged, bold. "robot" = square. Default is a round speech bubble. */
  kind?: "speech" | "shout" | "robot";
};

export type Panel = {
  id: string;
  scene: SceneId;
  /** The yellow narration box at the top of the page. */
  caption: string;
  bubbles: Bubble[];
  /** Big action word, like WHOOSH! */
  sfx?: { text: string; x: number; y: number; rotate: number; size?: number };
  /** Text for screen readers: what is happening in the picture. */
  alt: string;
};

export type ComicPage =
  | { kind: "cover" }
  | { kind: "panels"; panels: Panel[] } // 1 or 2 panels. Grandparent edition never goes above 2.
  | { kind: "hero-file" }
  /** One page that shows the child's photo turning into the cartoon hero. */
  | { kind: "photo-hero"; photo: string; hero: string; name: string }
  | { kind: "back" };

export type SampleComic = {
  id: EditionId;
  edition: string; // tab name
  /** true only when the edition can really be ordered today */
  available: boolean;
  forWho: string; // one line under the tab
  title: string;
  heroName: string;
  heroAge?: string;
  alias: string;
  superpower: string;
  catchphrase?: string;
  weakness: string;
  artStyleLabel: string;
  artStyle: ArtStyle;
  variant: HeroVariant;
  skin: string;
  palette: Palette;
  /** 1 = normal. The grandparent edition uses bigger speech bubble text. */
  bubbleScale: number;
  /** Minimum speech bubble size in points, for the printed book. */
  bubblePt: number;
  maxPanelsPerPage: 1 | 2;
  pages: ComicPage[];
  dedication: string;
  /** Optional: real page images (cover first, back cover last). If set, they replace the drawn art. */
  pageImages?: string[];
  /** Optional: page names shown under the book (one per page). */
  pageLabels?: string[];
  /** Optional: a real hero picture used as the cover art (title and names still drawn on top). */
  coverArt?: { src: string; alt: string };
};

export const EDITION_ORDER: EditionId[] = ["kids", "dad", "teacher", "grandparent"];

/* ------------------------------------------------------------------ */
/* 1. KIDS                                                             */
/* ------------------------------------------------------------------ */

const kids: SampleComic = {
  id: "kids",
  edition: "Kids",
  available: true,
  forWho: "Ages 3 to 16. The edition you can order today.",
  title: "Leo & The Backyard Galaxy",
  heroName: "Leo",
  heroAge: "8",
  alias: "Astro-Leo",
  superpower: "Gravity Boots & Star-Shield",
  weakness: "Dinner bell (he never misses it)",
  artStyleLabel: "Vibrant Saturday-morning action comic",
  artStyle: "saturday",
  variant: "kid",
  skin: "#d9a066",
  palette: {
    sky1: "#312e81",
    sky2: "#f472b6",
    ground: "#15803d",
    suit: "#2563eb",
    suit2: "#1e40af",
    accent: "#f97316",
    boot: "#facc15",
    ink: "#0f172a",
    paper: "#fff7ed",
    pop: "#fde047",
  },
  bubbleScale: 1,
  bubblePt: 9,
  maxPanelsPerPage: 1,
  dedication: "To Leo, the bravest explorer on Maple Street!",
  pages: [
    { kind: "cover" },
    {
      kind: "panels",
      panels: [
        {
          id: "k1",
          scene: "kid-treehouse",
          caption: "Saturday evening, Maple Street. Leo's treehouse telescope spots something glowing in the grass.",
          bubbles: [{ text: "That's no firefly... that's a star-core!", speaker: "Leo", x: 26, y: 19, w: 48, tail: "bl" }],
          alt: "A boy in a treehouse looks through a telescope at a glowing star that fell in the backyard.",
        },
      ],
    },
    {
      kind: "panels",
      panels: [
        {
          id: "k2",
          scene: "kid-boots",
          caption: "Astro-Leo straps on the glowing Gravity Boots.",
          bubbles: [{ text: "Boots on. Gravity off!", speaker: "Astro-Leo", x: 40, y: 22, w: 50, tail: "bl" }],
          sfx: { text: "WHOOSH!", x: 56, y: 70, rotate: -8 },
          alt: "The hero's glowing boots lift him a little above the grass.",
        },
      ],
    },
    {
      kind: "panels",
      panels: [
        {
          id: "k3",
          scene: "kid-drone",
          caption: "The Shadow Drone locks on to his Star-Shield. Time for a mirror trick.",
          bubbles: [
            { text: "TARGET FOUND. BEEP.", speaker: "Shadow Drone", x: 50, y: 20, w: 44, tail: "bl", kind: "robot" },
            { text: "Catch your own reflection!", speaker: "Astro-Leo", x: 40, y: 72, w: 54, tail: "tl" },
          ],
          sfx: { text: "ZAP!", x: 62, y: 52, rotate: 10 },
          alt: "A shadow drone shoots a beam at a mirror and the beam bounces back at the drone.",
        },
      ],
    },
    {
      kind: "panels",
      panels: [
        {
          id: "k4",
          scene: "kid-return",
          caption: "The star-core floats home to the sky. Dinner is still warm.",
          bubbles: [
            { text: "Leo! Dinner!", speaker: "Mom", x: 56, y: 24, w: 36, tail: "bl" },
            { text: "Coming! Mission complete.", speaker: "Astro-Leo", x: 2, y: 18, w: 36, tail: "br" },
          ],
          alt: "The hero hands the glowing star back to the sky while a kitchen window glows with dinner.",
        },
      ],
    },
    { kind: "back" },
  ],
};

/* ------------------------------------------------------------------ */
/* 2. SUPER DAD                                                        */
/* ------------------------------------------------------------------ */

const dad: SampleComic = {
  id: "dad",
  edition: "Super Dad",
  available: false,
  forWho: "For Father's Day and birthdays. Sample only for now.",
  title: "Captain Grill & The Monday Morning Meltdown",
  heroName: "Marcus",
  heroAge: "Dad",
  alias: "Captain Grill",
  superpower: "Thermal Spatula & Dad-Joke Shockwave",
  catchphrase: "Stand back, I read the manual!",
  weakness: "Missing soccer cleats",
  artStyleLabel: "Classic Silver Age retro comic",
  artStyle: "silver",
  variant: "dad",
  skin: "#8a5a3b",
  palette: {
    sky1: "#dc2626",
    sky2: "#fbbf24",
    ground: "#1d4ed8",
    suit: "#1d4ed8",
    suit2: "#1e3a8a",
    accent: "#dc2626",
    boot: "#dc2626",
    ink: "#111827",
    paper: "#fffbeb",
    pop: "#fde047",
  },
  bubbleScale: 1,
  bubblePt: 9,
  maxPanelsPerPage: 1,
  dedication: "Happy Father's Day to our real-life hero — Love, Maya & Sam",
  pages: [
    { kind: "cover" },
    {
      kind: "panels",
      panels: [
        {
          id: "d1",
          scene: "dad-kitchen",
          caption: "7:15 AM. One soccer cleat is missing. The toast is on fire.",
          bubbles: [
            { text: "Dad! Where are my cleats?!", speaker: "Sam", x: 44, y: 38, w: 46, tail: "bl", kind: "shout" },
            { text: "Nobody panic. I'm calling in a superhero.", speaker: "Marcus", x: 3, y: 76, w: 42, tail: "tr" },
          ],
          alt: "A messy kitchen at 7:15 with a smoking toaster and a kid holding one soccer cleat.",
        },
      ],
    },
    {
      kind: "panels",
      panels: [
        {
          id: "d2",
          scene: "dad-garage",
          caption: "In the garage, Marcus grabs the Thermal Spatula.",
          bubbles: [{ text: "Stand back, I read the manual!", speaker: "Captain Grill", x: 8, y: 18, w: 58, tail: "br", kind: "shout" }],
          sfx: { text: "SHING!", x: 62, y: 64, rotate: -10 },
          alt: "A dad in a garage raises a glowing spatula as his costume appears.",
        },
      ],
    },
    {
      kind: "panels",
      panels: [
        {
          id: "d3",
          scene: "dad-monster",
          caption: "The Procrastination Monster blocks the driveway. One legendary dad joke is all it takes.",
          bubbles: [
            { text: "I'd tell you a joke about procrastination... but I'll tell it later!", speaker: "Captain Grill", x: 3, y: 17, w: 52, tail: "br" },
            { text: "Noooo! Too relatable!", speaker: "Monster", x: 56, y: 36, w: 40, tail: "bl", kind: "shout" },
          ],
          sfx: { text: "BA-DUM-TSS!", x: 3, y: 37, rotate: -6, size: 0.72 },
          alt: "A hero blasts a sleepy purple monster with a shockwave labelled as a dad joke.",
        },
      ],
    },
    {
      kind: "panels",
      panels: [
        {
          id: "d4",
          scene: "dad-school",
          caption: "Dropping the kids off right at the school bell.",
          bubbles: [
            { text: "Dad, we're actually early!", speaker: "Maya", x: 50, y: 24, w: 44, tail: "bl" },
            { text: "Heroes arrive exactly on time.", speaker: "Captain Grill", x: 2, y: 28, w: 36, tail: "br" },
          ],
          sfx: { text: "RIIING!", x: 20, y: 14, rotate: -6 },
          alt: "A dad waves as two kids walk into school under a ringing bell.",
        },
      ],
    },
    { kind: "back" },
  ],
};

/* ------------------------------------------------------------------ */
/* 3. SUPER TEACHER                                                    */
/* ------------------------------------------------------------------ */

const teacher: SampleComic = {
  id: "teacher",
  edition: "Super Teacher",
  available: false,
  forWho: "A thank-you from the whole class. Sample only for now.",
  title: "Ms. Carter & The Secret of Room 204",
  heroName: "Ms. Elena Carter",
  alias: "Professor Spark",
  superpower: "Infinite Patience Aura & Chalkboard Portal",
  weakness: "Empty chalk boxes",
  artStyleLabel: "Warm modern graphic novel",
  artStyle: "modern",
  variant: "teacher",
  skin: "#f1c9a5",
  palette: {
    sky1: "#fde68a",
    sky2: "#fb7185",
    ground: "#92400e",
    suit: "#0f766e",
    suit2: "#115e59",
    accent: "#f59e0b",
    boot: "#7c2d12",
    ink: "#3b1d0e",
    paper: "#fffbeb",
    pop: "#fbbf24",
  },
  bubbleScale: 1,
  bubblePt: 9,
  maxPanelsPerPage: 1,
  dedication: "Thank you for making every day an adventure, Ms. Carter! — Class of 2026",
  pages: [
    { kind: "cover" },
    {
      kind: "panels",
      panels: [
        {
          id: "t1",
          scene: "teacher-fog",
          caption: "Monday, 9:02 AM. The Boredom Fog creeps into Room 204.",
          bubbles: [
            { text: "Is it lunch yet?", speaker: "Student", x: 56, y: 47, w: 38, tail: "bl" },
            { text: "Not on my watch.", speaker: "Ms. Carter", x: 4, y: 70, w: 40, tail: "tr" },
          ],
          alt: "A gray fog drifts over sleepy students while their teacher stands ready.",
        },
      ],
    },
    {
      kind: "panels",
      panels: [
        {
          id: "t2",
          scene: "teacher-marker",
          caption: "She lifts the Golden Whiteboard Marker.",
          bubbles: [{ text: "Class, let's draw something impossible.", speaker: "Professor Spark", x: 8, y: 18, w: 60, tail: "br" }],
          sfx: { text: "ZING!", x: 60, y: 62, rotate: 8 },
          alt: "A teacher holds up a glowing golden marker in front of a chalkboard.",
        },
      ],
    },
    {
      kind: "panels",
      panels: [
        {
          id: "t3",
          scene: "teacher-rocket",
          caption: "Fractions become a live rocket launch for the whole class.",
          bubbles: [
            { text: "1/2 + 1/4 = 3/4 power. Ready for launch!", speaker: "Student", x: 4, y: 30, w: 42, tail: "br" },
            { text: "Three... two... one... fractions away!", speaker: "Professor Spark", x: 52, y: 8, w: 44, tail: "br" },
          ],
          sfx: { text: "WHOOSH!", x: 6, y: 56, rotate: -10 },
          alt: "A paper rocket launches from a chalkboard while students cheer.",
        },
      ],
    },
    {
      kind: "panels",
      panels: [
        {
          id: "t4",
          scene: "teacher-fair",
          caption: "Room 204 saves the school science fair.",
          bubbles: [
            { text: "We did it, Ms. Carter!", speaker: "Student", x: 5, y: 26, w: 42, tail: "br" },
            { text: "No. You did it.", speaker: "Ms. Carter", x: 50, y: 66, w: 40, tail: "tl" },
          ],
          alt: "Students and their teacher celebrate beside a trophy at the science fair.",
        },
      ],
    },
    { kind: "back" },
  ],
};

/* ------------------------------------------------------------------ */
/* 4. SUPER GRANDPARENT (large print, max 2 panels per page)           */
/* ------------------------------------------------------------------ */

const grandparent: SampleComic = {
  id: "grandparent",
  edition: "Super Grandparent",
  available: false,
  forWho: "Large print, easy to read. Sample only for now.",
  title: "Grandpa Arthur: Guardian of the Golden Hour",
  heroName: "Arthur",
  heroAge: "68",
  alias: "The Timekeeper",
  superpower: "Wisdom Compass & Vintage Pocket-Watch Shield",
  weakness: "Cold coffee",
  artStyleLabel: "1960s Golden Age classic comic, high-contrast ink",
  artStyle: "golden",
  variant: "grandparent",
  skin: "#f0c8a8",
  palette: {
    sky1: "#f59e0b",
    sky2: "#fef3c7",
    ground: "#78350f",
    suit: "#7f1d1d",
    suit2: "#450a0a",
    accent: "#1e3a8a",
    boot: "#111827",
    ink: "#000000",
    paper: "#fef3c7",
    pop: "#ffffff",
  },
  bubbleScale: 1.35,
  bubblePt: 18,
  maxPanelsPerPage: 2,
  dedication: "For Grandpa Arthur — whose stories are our favorite superpower.",
  pages: [
    { kind: "cover" },
    {
      kind: "panels",
      panels: [
        {
          id: "g1",
          scene: "gp-workshop",
          caption: "Sunset. The workshop clock begins to chime.",
          bubbles: [{ text: "Golden hour. Time to go to work.", speaker: "Arthur", x: 4, y: 24, w: 62, tail: "br" }],
          alt: "An older man in a workshop full of clocks as the sun sets in the window.",
        },
      ],
    },
    {
      kind: "panels",
      panels: [
        {
          id: "g2",
          scene: "gp-parade",
          caption: "A runaway parade float rolls toward Main Street!",
          bubbles: [{ text: "Not today. Time... hold still!", speaker: "The Timekeeper", x: 3, y: 24, w: 52, tail: "br" }],
          sfx: { text: "TICK... TOCK.", x: 40, y: 11, rotate: -5, size: 0.85 },
          alt: "A hero holds up a glowing pocket watch and a runaway parade float freezes in place.",
        },
      ],
    },
    {
      kind: "panels",
      panels: [
        {
          id: "g3",
          scene: "gp-icecream",
          caption: "Afterwards: ice cream, the grandkids, and one secret.",
          bubbles: [{ text: "The secret? Show up, be kind, and never skip dessert.", speaker: "Grandpa Arthur", x: 5, y: 22, w: 72, tail: "br" }],
          alt: "A grandfather shares ice cream with two grandchildren at sunset.",
        },
      ],
    },
    { kind: "hero-file" },
    { kind: "back" },
  ],
};

export const SAMPLE_COMICS: Record<EditionId, SampleComic> = { kids, dad, teacher, grandparent };

export const SAMPLE_LIST: SampleComic[] = EDITION_ORDER.map((id) => SAMPLE_COMICS[id]);

/** The scene of the first story panel (used by the Self-Write preview). */
export function firstPanelScene(c: SampleComic): SceneId {
  for (const p of c.pages) {
    if (p.kind === "panels") return p.panels[0].scene;
  }
  return "kid-treehouse";
}

/* ------------------------------------------------------------------ */
/* Oliver: a real comic made by the KidVerse PC from one photo.         */
/* Oliver is an AI-made sample child, not a real customer.              */
/* Shown in the big sample book at the top of the home page.           */
/* Pages live in public/samples/oliver/. Page 2 of his PDF is left out  */
/* (an extra kid face in one panel).                                    */
/* ------------------------------------------------------------------ */

const O = "/samples/oliver";

export const OLIVER_SAMPLE: SampleComic = {
  ...kids,
  id: "kids",
  title: "Nova Star and the Stolen Dreams",
  heroName: "Oliver",
  heroAge: "5",
  dedication: "Made for Oliver's family by KidVerse Comics",
  pages: [
    { kind: "cover" },
    { kind: "photo-hero", photo: `${O}/photo.webp`, hero: "/preview/oliver-hero.webp", name: "Oliver" },
    { kind: "panels", panels: [] },
    { kind: "panels", panels: [] },
    { kind: "panels", panels: [] },
    { kind: "back" },
  ],
  pageImages: [`${O}/cover.webp`, "", `${O}/page-3.webp`, `${O}/page-4.webp`, `${O}/the-end.webp`, `${O}/talk-about-it.webp`],
  pageLabels: ["Cover", "From photo to hero", "Story page", "Story page", "The end", "Talk about it"],
};

/* ------------------------------------------------------------------ */
/* Ethan: a real 7-page comic made by the KidVerse PC from one photo.   */
/* Ethan is an AI-made sample child, not a real customer.               */
/* Shown in the big sample book at the top of the home page, in the    */
/* real order of the PDF. Only the message page (PDF page 2) is left    */
/* out, because a real one holds a family's private note.               */
/* ------------------------------------------------------------------ */

const ET = "/samples/ethan";

export const ETHAN_SAMPLE: SampleComic = {
  ...kids,
  id: "kids",
  title: "Cyber Kid and the Moon Meltdown",
  heroName: "Ethan",
  heroAge: "12",
  dedication: "Made for Ethan's family by KidVerse Comics",
  pages: [
    { kind: "cover" },
    { kind: "panels", panels: [] },
    { kind: "panels", panels: [] },
    { kind: "panels", panels: [] },
    { kind: "back" },
    { kind: "back" },
  ],
  pageImages: [`${ET}/cover.webp`, `${ET}/page-1.webp`, `${ET}/page-2.webp`, `${ET}/page-3.webp`, `${ET}/the-end.webp`, `${ET}/hero-zone.webp`],
  pageLabels: ["Cover", "Story page 1", "Story page 2", "Story page 3", "The End", "Hero Zone puzzle page"],
};
