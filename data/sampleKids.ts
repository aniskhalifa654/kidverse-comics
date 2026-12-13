/**
 * The two sample kids shown in the "Sample comics" section.
 * They are made with AI to show the process. They are NOT real customers and NOT real children.
 * Pictures live in /public/samples/<folder>/ : photo.jpg, hero.jpg, page-1.jpg ... page-4.jpg
 */

export type SampleKid = {
  id: string;
  folder: string;
  name: string;
  age: number;
  heroName: string;
  title: string;
  tone: string;
  blurb: string;
  facts: string[];
  pages: string[]; // one caption per page, in order
};

export const SAMPLE_KIDS: SampleKid[] = [
  {
    id: "zoe",
    folder: "zoe",
    name: "Zoe",
    age: 5,
    heroName: "Nova Star",
    title: "Zoe and the Lost Rainbow",
    tone: "Ages 3 to 6 • Gentle and fun",
    blurb:
      "All the colors vanish from Sunny Town. Zoe follows a gooey marshmallow trail and finds out the “villain” just wanted a friend.",
    facts: ["Power: cosmic flight and a star shield", "Villain: Captain Slimezilla", "Lesson: kindness wins"],
    pages: [
      "The colors drain out of the park, and Zoe’s star suit starts to glow.",
      "Nova Star flies over Sunny Town and spots a sticky marshmallow trail.",
      "Captain Slimezilla is holding the colors in a jar… and he is crying.",
      "Zoe turns her star shield into a slide. They play, and the rainbow comes back.",
    ],
  },
  {
    id: "jayden",
    folder: "jayden",
    name: "Jayden",
    age: 9,
    heroName: "Captain Volt",
    title: "Jayden and the Shadow-Bot Heist",
    tone: "Ages 7 and up • More action",
    blurb:
      "Dr. Shadow-Bot steals Metro City’s power core during the science fair. Jayden has lightning speed and one smart idea.",
    facts: ["Power: lightning speed and thunder bolts", "Villain: Dr. Shadow-Bot", "Lesson: think fast, stay calm"],
    pages: [
      "The lights go out at the science fair. Shadow-Bot’s drones grab the power core!",
      "Captain Volt races across the rooftops after the drones.",
      "Showdown in the clock tower: a whole swarm of drones attacks at once.",
      "Jayden’s magnet project pulls the drones down. The city lights up again!",
    ],
  },
];
