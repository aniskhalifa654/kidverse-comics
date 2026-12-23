import type { EditionId } from "@/data/sampleComics";
import { MAX_AGE, MIN_AGE, STORIES } from "@/data/stories";

/**
 * What the builder asks for, per edition.
 * The KIDS options are the same ones your pipeline already uses (STORY_GUIDE.txt).
 * The other editions are previews of what the form will ask when they open.
 */

export type Field = {
  key: string;
  label: string;
  /** "choice" = big buttons (girl / boy). "story" = story cards that follow girl/boy and age (data/stories.ts). */
  kind: "text" | "select" | "choice" | "story";
  placeholder?: string;
  options?: { value: string; label: string }[];
  maxLength?: number;
  required?: boolean;
};

export type EditionForm = {
  nameLabel: string;
  fields: Field[];
  /** One-line story teaser that changes live as the visitor types. */
  teaser: (v: Record<string, string>) => string;
  /** Three starter lines for the Self-Write preview. */
  scriptStarters: string[];
};

const opt = (value: string, label?: string) => ({ value, label: label ?? value });

/** Readable words for the kids superpowers, for the live preview line. */
const FORMS_KIDS_POWER_LABELS: Record<string, string> = {
  "Lightning Speed & Thunder Bolt": "Lightning speed and thunder bolts",
  "Cosmic Flight & Star Shield": "Cosmic flight and a star shield",
  "Tech Armor & Gadget Drone": "Smart tech armor and a robo-drone",
  "Elemental Fire & Ice Control": "Fire and ice powers",
};

export const FORMS: Record<EditionId, EditionForm> = {
  kids: {
    nameLabel: "Child's first name",
    fields: [
      { key: "name", label: "Child's first name", kind: "text", placeholder: "Leo", maxLength: 24, required: true },
      { key: "hero", label: "Girl or boy?", kind: "choice", required: true, options: [opt("Girl", "Girl"), opt("Boy", "Boy")] },
      {
        key: "age",
        label: "Age",
        kind: "select",
        placeholder: "Pick the age",
        required: true,
        options: Array.from({ length: MAX_AGE - MIN_AGE + 1 }, (_, i) => opt(String(MIN_AGE + i), `${MIN_AGE + i} years old`)),
      },
      { key: "villain", label: "Pick a story", kind: "story", required: true },
      {
        key: "genre",
        label: "Adventure",
        kind: "select",
        options: [
          opt("City Defender", "Metro City Defender"),
          opt("Galactic Space", "Galactic Space Quest"),
          opt("Dino & Jungle", "Dino & Jungle Adventure"),
          opt("Magic Academy", "Magic & Mythic Powers"),
        ],
      },
      {
        key: "power",
        label: "Superpower",
        kind: "select",
        options: [
          opt("Lightning Speed & Thunder Bolt", "Lightning speed and thunder bolts"),
          opt("Cosmic Flight & Star Shield", "Cosmic flight and a star shield"),
          opt("Tech Armor & Gadget Drone", "Smart tech armor and a robo-drone"),
          opt("Elemental Fire & Ice Control", "Fire and ice powers"),
        ],
      },
    ],
    teaser: (v) => {
      const who = v.name || "Your child";
      const powerField = FORMS_KIDS_POWER_LABELS[v.power];
      const power = powerField ? powerField.charAt(0).toLowerCase() + powerField.slice(1) : "a superpower";
      const teaser = STORIES.find((s) => s.villain === v.villain)?.teaser;
      if (teaser) return `${who} gets ${power}. ${teaser}`;
      return `${who} gets ${power} and must stop ${v.villain || "a sneaky villain"}. Dinner is waiting, so there is no time to lose.`;
    },
    scriptStarters: ["Boots on. Gravity off!", "Catch your own reflection!", "Coming! Mission complete."],
  },

  dad: {
    nameLabel: "Dad's first name",
    fields: [
      { key: "name", label: "Dad's first name", kind: "text", placeholder: "Marcus", maxLength: 24, required: true },
      { key: "alias", label: "Hero name", kind: "text", placeholder: "Captain Grill", maxLength: 28 },
      {
        key: "power",
        label: "Superpower",
        kind: "select",
        options: [opt("Thermal Spatula", "Thermal spatula"), opt("Dad-Joke Shockwave", "Dad-joke shockwave"), opt("Toolbox of Doom", "Toolbox of Doom")],
      },
      {
        key: "villain",
        label: "Villain",
        kind: "select",
        options: [opt("The Procrastination Monster"), opt("The Monday Morning Meltdown"), opt("The Lost Car Keys")],
      },
      { key: "from", label: "Dedication from", kind: "text", placeholder: "Maya & Sam", maxLength: 40 },
    ],
    teaser: (v) => `${v.alias || "Captain Dad"} (${v.name || "Dad"}) saves the school run with ${v.power ? v.power.toLowerCase() : "a spatula"} and beats ${v.villain || "Monday"}.`,
    scriptStarters: ["Stand back, I read the manual!", "I'd tell you a joke... but later!", "Heroes arrive exactly when they mean to."],
  },

  teacher: {
    nameLabel: "Teacher's name",
    fields: [
      { key: "name", label: "Teacher's name", kind: "text", placeholder: "Ms. Carter", maxLength: 28, required: true },
      { key: "room", label: "Room or class", kind: "text", placeholder: "Room 204", maxLength: 24 },
      {
        key: "power",
        label: "Superpower",
        kind: "select",
        options: [opt("Infinite Patience Aura", "Infinite patience aura"), opt("Chalkboard Portal", "Chalkboard portal"), opt("Golden Whiteboard Marker", "Golden whiteboard marker")],
      },
      {
        key: "villain",
        label: "Villain",
        kind: "select",
        options: [opt("The Boredom Fog"), opt("The Monday Slump"), opt("The Homework Hydra")],
      },
      { key: "from", label: "Dedication from", kind: "text", placeholder: "Class of 2026", maxLength: 40 },
    ],
    teaser: (v) => `${v.name || "Your teacher"} turns ${v.room || "the classroom"} into a launch pad and defeats ${v.villain || "the Boredom Fog"} with ${v.power ? v.power.toLowerCase() : "patience"}.`,
    scriptStarters: ["Not on my watch.", "Class, let's draw something impossible.", "No. You did it."],
  },

  grandparent: {
    nameLabel: "Grandparent's first name",
    fields: [
      { key: "name", label: "Grandparent's first name", kind: "text", placeholder: "Arthur", maxLength: 24, required: true },
      { key: "age", label: "Age", kind: "text", placeholder: "68", maxLength: 3 },
      {
        key: "power",
        label: "Superpower",
        kind: "select",
        options: [opt("Wisdom Compass", "Wisdom compass"), opt("Pocket-Watch Shield", "Pocket-watch shield"), opt("Story Magic", "Story magic")],
      },
      {
        key: "villain",
        label: "Villain",
        kind: "select",
        options: [opt("The Runaway Parade Float"), opt("The Lost Remote"), opt("Bedtime Before Dessert")],
      },
      { key: "from", label: "Dedication from", kind: "text", placeholder: "Your grandkids", maxLength: 40 },
    ],
    teaser: (v) => `${v.name || "Grandpa"}, The Timekeeper, uses ${v.power ? v.power.toLowerCase() : "a pocket watch"} to stop ${v.villain || "a runaway float"}. Large print, easy to read.`,
    scriptStarters: ["Golden hour. Time to go to work.", "Not today. Time... hold still!", "Show up, be kind, never skip dessert."],
  },
};
