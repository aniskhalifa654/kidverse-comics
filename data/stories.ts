/**
 * The stories a parent can pick on the order form, tagged by girl/boy and by age group.
 *
 * The form asks "girl or boy" first, then the age (3 to 16), and then shows ONLY the stories
 * whose `genders` and `groups` include that child. Each age group gets stories written the way
 * kids of that age think (simple and gentle for little ones, bigger choices for teens).
 *
 * `villain` is what the order sends to the PC. It must match a story key in
 * KidVerse\stories\stories.json and a villain key in KidVerse\stories\options.json on the PC.
 * The PC picks "little" (age 3-6) or "big" (age 7+) inside that story, so ages 11-16 just use "big".
 *
 * To add new stories: add an entry here AND the same key on the PC (update zip). Never remove a key
 * the PC still has orders for.
 */

export type Gender = "girl" | "boy";
export type AgeGroupId = "3-5" | "6-8" | "9-12" | "13-16";

export const MIN_AGE = 3;
export const MAX_AGE = 16;

export const AGE_GROUPS: { id: AgeGroupId; min: number; max: number; label: string; style: string }[] = [
  { id: "3-5", min: 3, max: 5, label: "Ages 3 to 5", style: "Gentle, simple and funny" },
  { id: "6-8", min: 6, max: 8, label: "Ages 6 to 8", style: "Brave, kind and silly" },
  { id: "9-12", min: 9, max: 12, label: "Ages 9 to 12", style: "Big adventure and teamwork" },
  { id: "13-16", min: 13, max: 16, label: "Ages 13 to 16", style: "Real choices and cool action" },
];

const ALL_GROUPS: AgeGroupId[] = AGE_GROUPS.map((g) => g.id);
const BOTH: Gender[] = ["girl", "boy"];

export type Story = {
  /** Sent to the PC as the order's "villain". Must match the PC's stories.json key. */
  villain: string;
  /** Shown on the form. */
  title: string;
  /** One short line about the story. */
  blurb: string;
  genders: Gender[];
  groups: AgeGroupId[];
  /** Shown with a "Special" badge, first in its list. */
  special?: boolean;
  /** Words after "Name &" on the live cover (default: the villain's name). */
  cover?: string;
  /** Line for the live preview bubble, after "<Name> gets <power>." (default: "must stop <villain>"). */
  teaser?: string;
};

/**
 * The 4 stories the PC can make today. They stay open for every child until the new
 * girl/boy stories for each age group are added, so ordering never breaks.
 */
export const STORIES: Story[] = [
  {
    villain: "Huffle Grump",
    title: "Twinkle the Rainbow Unicorn",
    blurb: "Help a little unicorn get her sparkle back and fly",
    genders: ["girl"],
    groups: ["3-5"],
    special: true,
    cover: "the Rainbow Unicorn",
    teaser: "Twinkle the unicorn lost her sparkle and can't fly to the rainbow party. Time to help a friend!",
  },
  { villain: "Dr. Shadow-Bot", title: "Dr. Shadow-Bot", blurb: "A toy-stealing robot", genders: BOTH, groups: ALL_GROUPS },
  { villain: "Captain Slimezilla", title: "Captain Slimezilla", blurb: "A gooey marshmallow monster", genders: BOTH, groups: ALL_GROUPS },
  { villain: "Baron Bedtime", title: "Baron Bedtime", blurb: "A grumpy dream-snatcher", genders: BOTH, groups: ALL_GROUPS },
  { villain: "Professor Astro-Naught", title: "Professor Astro-Naught", blurb: "The moon-cheese bandit", genders: BOTH, groups: ALL_GROUPS },
];

/** "Girl" / "girl" / "Girl superhero" -> "girl". Anything else that is set -> "boy". Empty -> null. */
export function genderOf(hero: string | undefined): Gender | null {
  const h = (hero ?? "").trim().toLowerCase();
  if (!h) return null;
  return h.startsWith("g") ? "girl" : "boy";
}

/** The age as a whole number 3-16, or null. */
export function ageOf(age: string | undefined): number | null {
  const n = Number.parseInt((age ?? "").trim(), 10);
  return Number.isFinite(n) && n >= MIN_AGE && n <= MAX_AGE ? n : null;
}

export function ageGroupOf(age: number | null): (typeof AGE_GROUPS)[number] | null {
  if (age === null) return null;
  return AGE_GROUPS.find((g) => age >= g.min && age <= g.max) ?? null;
}

/** The stories for this child. Empty until both girl/boy and age are picked. */
export function storiesFor(hero: string | undefined, age: string | undefined): Story[] {
  const gender = genderOf(hero);
  const group = ageGroupOf(ageOf(age));
  if (!gender || !group) return [];
  return STORIES.filter((s) => s.genders.includes(gender) && s.groups.includes(group.id));
}
