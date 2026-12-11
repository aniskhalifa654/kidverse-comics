import { useId } from "react";
import type { ReactNode } from "react";
import type { ArtStyle, HeroVariant, Palette, SceneId } from "@/data/sampleComics";

/**
 * Placeholder comic art, drawn with plain SVG shapes so the site has no image files to host.
 * Every scene is 400 x 520 (a letter-size page). Real pipeline art replaces this later.
 */

export type ArtKey = SceneId | "back" | "hero-file";

type Ctx = {
  pal: Palette;
  skin: string;
  variant: HeroVariant;
  style: ArtStyle;
  sw: number;
  uid: string;
};

const FONT = "Bangers, Impact, 'Arial Black', sans-serif";

/* ----------------------------- tiny helpers ----------------------------- */

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const f1 = (n: number) => n.toFixed(1);

const inkOf = (c: Ctx) => ({
  stroke: c.pal.ink,
  strokeWidth: c.sw,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
});

function starPoints(cx: number, cy: number, R: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? R : r;
    pts.push(`${f1(cx + Math.cos(a) * rad)},${f1(cy + Math.sin(a) * rad)}`);
  }
  return pts.join(" ");
}

function Star({ c, x, y, R, r, fill }: { c: Ctx; x: number; y: number; R: number; r: number; fill: string }) {
  return <polygon points={starPoints(x, y, R, r)} fill={fill} {...inkOf(c)} />;
}

function Rays({ cx, cy, n = 16, color, opacity = 0.2 }: { cx: number; cy: number; n?: number; color: string; opacity?: number }) {
  const out: ReactNode[] = [];
  const R = 900;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 0.5) / n) * Math.PI * 2;
    out.push(
      <polygon
        key={i}
        points={`${cx},${cy} ${f1(cx + Math.cos(a0) * R)},${f1(cy + Math.sin(a0) * R)} ${f1(cx + Math.cos(a1) * R)},${f1(cy + Math.sin(a1) * R)}`}
        fill={color}
        opacity={opacity}
      />,
    );
  }
  return <g>{out}</g>;
}

function Stars({ color, count, seed, maxY }: { color: string; count: number; seed: number; maxY: number }) {
  const r = rand(seed);
  const out: ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    out.push(<circle key={i} cx={f1(r() * 400)} cy={f1(r() * maxY)} r={f1(1 + r() * 2.2)} fill={color} opacity={f1(0.5 + r() * 0.5)} />);
  }
  return <g>{out}</g>;
}

function Cloud({ x, y, s = 1, fill, opacity = 1 }: { x: number; y: number; s?: number; fill: string; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill} opacity={opacity}>
      <circle cx="0" cy="0" r="18" />
      <circle cx="24" cy="-9" r="23" />
      <circle cx="52" cy="2" r="17" />
      <rect x="-18" y="0" width="88" height="17" rx="8" />
    </g>
  );
}

function Glow({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={color} opacity={0.12} />
      <circle cx={x} cy={y} r={r * 0.75} fill={color} opacity={0.18} />
      <circle cx={x} cy={y} r={r * 0.5} fill={color} opacity={0.3} />
      <circle cx={x} cy={y} r={r * 0.3} fill={color} opacity={0.6} />
    </g>
  );
}

function Hill({ c, y, fill }: { c: Ctx; y: number; fill?: string }) {
  return <path d={`M0,${y} Q100,${y - 22} 200,${y} T400,${y} V520 H0 Z`} fill={fill ?? c.pal.ground} {...inkOf(c)} />;
}

function Clock({ c, x, y, r, h, m, face = "#fff" }: { c: Ctx; x: number; y: number; r: number; h: number; m: number; face?: string }) {
  const ha = (((h % 12) + m / 60) * 30 * Math.PI) / 180;
  const ma = ((m * 6) * Math.PI) / 180;
  const hx = x + Math.sin(ha) * r * 0.5;
  const hy = y - Math.cos(ha) * r * 0.5;
  const mx = x + Math.sin(ma) * r * 0.78;
  const my = y - Math.cos(ma) * r * 0.78;
  const ticks: ReactNode[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 * Math.PI) / 180;
    ticks.push(
      <line
        key={i}
        x1={f1(x + Math.sin(a) * r * 0.82)}
        y1={f1(y - Math.cos(a) * r * 0.82)}
        x2={f1(x + Math.sin(a) * r * 0.94)}
        y2={f1(y - Math.cos(a) * r * 0.94)}
        stroke={c.pal.ink}
        strokeWidth={Math.max(1, r * 0.06)}
      />,
    );
  }
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={face} {...inkOf(c)} />
      {ticks}
      <line x1={x} y1={y} x2={f1(hx)} y2={f1(hy)} stroke={c.pal.ink} strokeWidth={Math.max(2, r * 0.1)} strokeLinecap="round" />
      <line x1={x} y1={y} x2={f1(mx)} y2={f1(my)} stroke={c.pal.ink} strokeWidth={Math.max(1.5, r * 0.07)} strokeLinecap="round" />
      <circle cx={x} cy={y} r={Math.max(2, r * 0.07)} fill={c.pal.ink} />
    </g>
  );
}

/* ------------------------------ characters ------------------------------ */

type ArmPose = "out" | "up" | "down" | "point" | "hold";

const ARMS: Record<ArmPose, [[number, number], [number, number]]> = {
  out: [[-66, -104], [66, -104]],
  up: [[-52, -178], [52, -178]],
  down: [[-38, -64], [38, -64]],
  point: [[-38, -62], [82, -152]],
  hold: [[-40, -62], [58, -166]],
};

const CIVIL: Record<HeroVariant, { suit: string; suit2: string }> = {
  kid: { suit: "#60a5fa", suit2: "#334155" },
  dad: { suit: "#94a3b8", suit2: "#475569" },
  teacher: { suit: "#0f766e", suit2: "#334155" },
  grandparent: { suit: "#a16207", suit2: "#44403c" },
};

const HAIR: Record<HeroVariant, string> = {
  kid: "#3b2417",
  dad: "#1f1209",
  teacher: "#4a2c17",
  grandparent: "#f8fafc",
};

type HeroProps = {
  c: Ctx;
  x: number;
  y: number;
  s?: number;
  arms?: ArmPose;
  cape?: boolean;
  flip?: boolean;
  glowFeet?: boolean;
  civ?: boolean;
  hold?: ReactNode;
};

function Emblem({ c }: { c: Ctx }) {
  const { pal, variant } = c;
  const ink = inkOf(c);
  if (variant === "kid") return <Star c={c} x={0} y={-104} R={13} r={5.5} fill={pal.pop} />;
  if (variant === "dad")
    return (
      <g>
        <path d="M0,-120 C11,-107 13,-97 0,-88 C-13,-97 -11,-107 0,-120 Z" fill={pal.pop} {...ink} />
        <path d="M0,-108 C5,-102 5,-98 0,-94 C-5,-98 -5,-102 0,-108 Z" fill={pal.accent} />
      </g>
    );
  if (variant === "teacher")
    return (
      <g>
        <path d="M-13,-112 L0,-108 L0,-92 L-13,-96 Z" fill={pal.pop} {...ink} />
        <path d="M13,-112 L0,-108 L0,-92 L13,-96 Z" fill="#fff" {...ink} />
      </g>
    );
  return (
    <g>
      <circle cx="0" cy="-104" r="13" fill={pal.paper} {...ink} />
      <line x1="0" y1="-104" x2="0" y2="-113" stroke={pal.ink} strokeWidth="2.2" />
      <line x1="0" y1="-104" x2="7" y2="-100" stroke={pal.ink} strokeWidth="2.2" />
    </g>
  );
}

function Hero({ c, x, y, s = 1, arms = "out", cape = true, flip = false, glowFeet = false, civ = false, hold }: HeroProps) {
  const { pal, skin, variant, sw, uid } = c;
  const wide = variant === "dad" ? 1.14 : variant === "grandparent" ? 1.04 : 1;
  const sx = (flip ? -1 : 1) * s * wide;
  const suit = civ ? CIVIL[variant].suit : pal.suit;
  const suit2 = civ ? CIVIL[variant].suit2 : pal.suit2;
  const boot = civ ? "#475569" : pal.boot;
  const showCape = cape && !civ;
  const [lend, rend] = ARMS[arms];
  const ink = inkOf(c);
  const clipId = `${uid}-hc-${Math.round(x)}-${Math.round(y)}`;
  const hair = HAIR[variant];
  const masked = !civ && (variant === "kid" || variant === "dad");

  return (
    <g transform={`translate(${x} ${y}) scale(${f1(sx)} ${f1(s)})`}>
      {glowFeet && (
        <g>
          <ellipse cx="0" cy="14" rx="52" ry="12" fill={pal.pop} opacity="0.35" />
          <ellipse cx="0" cy="14" rx="34" ry="7" fill="#fff" opacity="0.6" />
        </g>
      )}
      {/* teacher hair behind head */}
      {variant === "teacher" && (
        <g>
          <circle cx="0" cy="-192" r="12" fill={hair} {...ink} />
          <path d="M-33,-150 Q-36,-192 0,-192 Q36,-192 33,-150 L35,-116 Q22,-126 18,-142 L-18,-142 Q-22,-126 -35,-116 Z" fill={hair} {...ink} />
        </g>
      )}
      {showCape && <path d="M-30,-130 C-74,-96 -84,-24 -52,2 L52,2 C84,-24 74,-96 30,-130 Z" fill={pal.accent} {...ink} />}
      {/* legs + boots */}
      <rect x="-24" y="-66" width="20" height="54" rx="6" fill={suit2} {...ink} />
      <rect x="4" y="-66" width="20" height="54" rx="6" fill={suit2} {...ink} />
      <rect x="-29" y="-18" width="27" height="18" rx="5" fill={boot} {...ink} />
      <rect x="2" y="-18" width="27" height="18" rx="5" fill={boot} {...ink} />
      {/* torso */}
      <path d="M-32,-134 Q0,-146 32,-134 L27,-60 L-27,-60 Z" fill={suit} {...ink} />
      <rect x="-27" y="-70" width="54" height="9" rx="3" fill={civ ? "#334155" : pal.pop} {...ink} />
      {!civ && <Emblem c={c} />}
      {/* arms */}
      <g>
        <line x1="-30" y1="-126" x2={lend[0]} y2={lend[1]} stroke={pal.ink} strokeWidth={14 + sw * 2} strokeLinecap="round" />
        <line x1="-30" y1="-126" x2={lend[0]} y2={lend[1]} stroke={suit} strokeWidth="14" strokeLinecap="round" />
        <circle cx={lend[0]} cy={lend[1]} r="8" fill={skin} {...ink} />
        <line x1="30" y1="-126" x2={rend[0]} y2={rend[1]} stroke={pal.ink} strokeWidth={14 + sw * 2} strokeLinecap="round" />
        <line x1="30" y1="-126" x2={rend[0]} y2={rend[1]} stroke={suit} strokeWidth="14" strokeLinecap="round" />
        <circle cx={rend[0]} cy={rend[1]} r="8" fill={skin} {...ink} />
      </g>
      {hold && <g transform={`translate(${rend[0]} ${rend[1]})`}>{hold}</g>}
      {/* head */}
      <defs>
        <clipPath id={clipId}>
          <circle cx="0" cy="-156" r="28" />
        </clipPath>
      </defs>
      <circle cx="0" cy="-156" r="28" fill={skin} {...ink} />
      {variant === "grandparent" && (
        <g>
          <ellipse cx="-27" cy="-158" rx="8" ry="13" fill={hair} {...ink} />
          <ellipse cx="27" cy="-158" rx="8" ry="13" fill={hair} {...ink} />
          <path d="M-20,-176 Q0,-190 20,-176 Q0,-182 -20,-176 Z" fill={hair} stroke={pal.ink} strokeWidth={sw * 0.6} />
        </g>
      )}
      {variant === "dad" && (
        <path d="M-25,-142 Q0,-114 25,-142 Q16,-134 0,-132 Q-16,-134 -25,-142 Z" fill="#1f1209" opacity="0.88" />
      )}
      {masked && (
        <g>
          <g clipPath={`url(#${clipId})`}>
            <rect x="-30" y="-169" width="60" height="19" fill={pal.accent} stroke={pal.ink} strokeWidth={sw * 0.7} />
          </g>
          <ellipse cx="-10" cy="-159" rx="7" ry="5.5" fill="#fff" />
          <ellipse cx="10" cy="-159" rx="7" ry="5.5" fill="#fff" />
          <circle cx="-9" cy="-159" r="2.8" fill={pal.ink} />
          <circle cx="11" cy="-159" r="2.8" fill={pal.ink} />
        </g>
      )}
      {!masked && (
        <g>
          <circle cx="-10" cy="-158" r="3" fill={pal.ink} />
          <circle cx="10" cy="-158" r="3" fill={pal.ink} />
        </g>
      )}
      {/* glasses */}
      {(variant === "teacher" || variant === "grandparent") && (
        <g fill="none" stroke={pal.ink} strokeWidth={Math.max(2, sw * 0.7)}>
          <circle cx="-10" cy="-158" r="8.5" />
          <circle cx="10" cy="-158" r="8.5" />
          <line x1="-1.5" y1="-158" x2="1.5" y2="-158" />
        </g>
      )}
      {/* mouth */}
      {variant === "grandparent" ? (
        <g>
          <path d="M-15,-146 Q-7,-153 0,-147 Q7,-153 15,-146 Q8,-139 0,-143 Q-8,-139 -15,-146 Z" fill="#fff" {...ink} />
          <path d="M-5,-137 Q0,-133 5,-137" fill="none" stroke={pal.ink} strokeWidth="2" strokeLinecap="round" />
        </g>
      ) : (
        <path d="M-10,-144 Q0,-135 10,-144" fill="none" stroke={variant === "dad" ? pal.paper : pal.ink} strokeWidth="2.6" strokeLinecap="round" />
      )}
      {variant !== "grandparent" && <circle cx="-18" cy="-148" r="4" fill="#fb7185" opacity="0.3" />}
      {variant !== "grandparent" && <circle cx="18" cy="-148" r="4" fill="#fb7185" opacity="0.3" />}
      {/* hair / hats */}
      {variant === "kid" && (
        <path d="M-28,-162 Q-30,-192 0,-192 Q30,-192 28,-162 Q14,-173 0,-171 Q-14,-173 -28,-162 Z" fill={hair} {...ink} />
      )}
      {variant === "dad" && !civ && (
        <g>
          <rect x="-24" y="-186" width="48" height="14" rx="3" fill="#fff" {...ink} />
          <circle cx="-14" cy="-198" r="14" fill="#fff" {...ink} />
          <circle cx="6" cy="-205" r="16" fill="#fff" {...ink} />
          <circle cx="23" cy="-196" r="12" fill="#fff" {...ink} />
          <rect x="-24" y="-186" width="48" height="14" rx="3" fill="#fff" />
          <line x1="-24" y1="-172" x2="24" y2="-172" stroke={pal.ink} strokeWidth={sw} />
        </g>
      )}
      {variant === "dad" && civ && (
        <path d="M-28,-164 Q-30,-190 0,-190 Q30,-190 28,-164 Q14,-174 0,-172 Q-14,-174 -28,-164 Z" fill={hair} {...ink} />
      )}
      {variant === "teacher" && (
        <path d="M-29,-158 Q-8,-190 29,-160 Q8,-170 -29,-158 Z" fill={hair} {...ink} />
      )}
    </g>
  );
}

function Kid({
  c,
  x,
  y,
  s = 1,
  shirt,
  hair = "#3b2417",
  skin,
  arms = "down",
}: {
  c: Ctx;
  x: number;
  y: number;
  s?: number;
  shirt: string;
  hair?: string;
  skin: string;
  arms?: "down" | "up";
}) {
  const ink = inkOf(c);
  const ay = arms === "up" ? -112 : -50;
  const ax = arms === "up" ? 30 : 26;
  return (
    <g transform={`translate(${x} ${y}) scale(${f1(s)})`}>
      <rect x="-15" y="-42" width="11" height="40" rx="4" fill="#334155" {...ink} />
      <rect x="4" y="-42" width="11" height="40" rx="4" fill="#334155" {...ink} />
      <rect x="-17" y="-8" width="14" height="8" rx="3" fill="#f8fafc" {...ink} />
      <rect x="3" y="-8" width="14" height="8" rx="3" fill="#f8fafc" {...ink} />
      <rect x="-19" y="-86" width="38" height="48" rx="11" fill={shirt} {...ink} />
      <line x1="-17" y1="-76" x2={-ax} y2={ay} stroke={c.pal.ink} strokeWidth={12 + c.sw * 2} strokeLinecap="round" />
      <line x1="-17" y1="-76" x2={-ax} y2={ay} stroke={shirt} strokeWidth="12" strokeLinecap="round" />
      <line x1="17" y1="-76" x2={ax} y2={ay} stroke={c.pal.ink} strokeWidth={12 + c.sw * 2} strokeLinecap="round" />
      <line x1="17" y1="-76" x2={ax} y2={ay} stroke={shirt} strokeWidth="12" strokeLinecap="round" />
      <circle cx={-ax} cy={ay} r="6.5" fill={skin} {...ink} />
      <circle cx={ax} cy={ay} r="6.5" fill={skin} {...ink} />
      <circle cx="0" cy="-106" r="21" fill={skin} {...ink} />
      <path d="M-21,-108 Q-22,-130 0,-130 Q22,-130 21,-108 Q10,-117 0,-115 Q-10,-117 -21,-108 Z" fill={hair} {...ink} />
      <circle cx="-7.5" cy="-104" r="2.4" fill={c.pal.ink} />
      <circle cx="7.5" cy="-104" r="2.4" fill={c.pal.ink} />
      <path d="M-7,-94 Q0,-88 7,-94" fill="none" stroke={c.pal.ink} strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );
}


/* ------------------------------- props --------------------------------- */

function Spatula({ c }: { c: Ctx }) {
  return (
    <g transform="rotate(28)">
      <rect x="-3.5" y="-62" width="7" height="60" rx="3" fill={c.pal.ink} />
      <rect x="-16" y="-98" width="32" height="38" rx="5" fill="#e5e7eb" {...inkOf(c)} />
      <line x1="-8" y1="-92" x2="-8" y2="-66" stroke="#9ca3af" strokeWidth="2" />
      <line x1="0" y1="-92" x2="0" y2="-66" stroke="#9ca3af" strokeWidth="2" />
      <line x1="8" y1="-92" x2="8" y2="-66" stroke="#9ca3af" strokeWidth="2" />
      <path d="M-12,-100 C-6,-120 0,-112 2,-128 C10,-114 14,-110 12,-100 Z" fill={c.pal.pop} stroke={c.pal.accent} strokeWidth="2" />
    </g>
  );
}

function Marker({ c }: { c: Ctx }) {
  return (
    <g transform="rotate(24)">
      <Glow x={0} y={-72} r={34} color={c.pal.pop} />
      <rect x="-6" y="-70" width="12" height="66" rx="4" fill="#fbbf24" {...inkOf(c)} />
      <rect x="-6" y="-80" width="12" height="12" rx="2" fill={c.pal.ink} />
      <rect x="-6" y="-48" width="12" height="8" fill="#b45309" />
    </g>
  );
}

function PocketWatch({ c, r = 26 }: { c: Ctx; r?: number }) {
  return (
    <g>
      <Glow x={0} y={0} r={r * 2} color="#fde68a" />
      <circle cx="0" cy="0" r={r} fill="#fcd34d" {...inkOf(c)} />
      <circle cx="0" cy="0" r={r * 0.78} fill={c.pal.paper} stroke={c.pal.ink} strokeWidth="2" />
      <line x1="0" y1="0" x2="0" y2={-r * 0.55} stroke={c.pal.ink} strokeWidth="3" strokeLinecap="round" />
      <line x1="0" y1="0" x2={r * 0.4} y2={r * 0.1} stroke={c.pal.ink} strokeWidth="3" strokeLinecap="round" />
      <circle cx="0" cy={-r - 5} r="5" fill="none" stroke={c.pal.ink} strokeWidth="3" />
    </g>
  );
}

function IceCream({ c, flavor = "#f9a8d4" }: { c: Ctx; flavor?: string }) {
  return (
    <g>
      <path d="M-9,-6 L9,-6 L0,30 Z" fill="#d97706" {...inkOf(c)} />
      <circle cx="0" cy="-14" r="13" fill={flavor} {...inkOf(c)} />
      <circle cx="0" cy="-32" r="10" fill="#fef3c7" {...inkOf(c)} />
    </g>
  );
}

function Cleat({ c, x, y, s = 1, rot = 0 }: { c: Ctx; x: number; y: number; s?: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M-26,0 L-26,-14 Q-8,-22 6,-12 L26,-8 Q30,0 22,6 L-22,6 Z" fill="#dc2626" {...inkOf(c)} />
      <rect x="-20" y="6" width="5" height="6" fill={c.pal.ink} />
      <rect x="-6" y="6" width="5" height="6" fill={c.pal.ink} />
      <rect x="8" y="6" width="5" height="6" fill={c.pal.ink} />
    </g>
  );
}

function Chalkboard({ c, x, y, w, h }: { c: Ctx; x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill="#14532d" stroke="#92400e" strokeWidth={Math.max(5, c.sw * 2)} />
      <rect x={x + 8} y={y + h - 8} width={w - 16} height="4" fill="#e5e7eb" opacity="0.7" />
    </g>
  );
}

function Sparkles({ pts, color, size = 8 }: { pts: [number, number][]; color: string; size?: number }) {
  return (
    <g fill={color}>
      {pts.map(([x, y], i) => (
        <path key={i} d={`M${x},${y - size} L${x + size * 0.3},${y - size * 0.3} L${x + size},${y} L${x + size * 0.3},${y + size * 0.3} L${x},${y + size} L${x - size * 0.3},${y + size * 0.3} L${x - size},${y} L${x - size * 0.3},${y - size * 0.3} Z`} />
      ))}
    </g>
  );
}

/* ------------------------------- scenes -------------------------------- */

function KidCover(c: Ctx) {
  const { pal: p } = c;
  return (
    <g>
      <Stars color="#fff" count={36} seed={3} maxY={340} />
      <Rays cx={200} cy={340} n={18} color="#fff" opacity={0.1} />
      <circle cx="326" cy="204" r="40" fill={p.pop} {...inkOf(c)} />
      <ellipse cx="326" cy="204" rx="66" ry="12" fill="none" stroke={p.accent} strokeWidth="6" transform="rotate(-18 326 204)" />
      <Hill c={c} y={452} />
      <Glow x={200} y={196} r={80} color={p.pop} />
      <Star c={c} x={200} y={196} R={34} r={15} fill={p.pop} />
      <Hero c={c} x={200} y={510} s={1.42} arms="up" />
    </g>
  );
}

function KidTreehouse(c: Ctx) {
  const { pal: p } = c;
  return (
    <g>
      <Stars color="#fff" count={30} seed={7} maxY={300} />
      <circle cx="320" cy="140" r="26" fill="#fef9c3" opacity="0.9" />
      <rect x="40" y="250" width="40" height="270" fill="#78350f" {...inkOf(c)} />
      <circle cx="60" cy="226" r="72" fill="#166534" {...inkOf(c)} />
      <circle cx="12" cy="262" r="48" fill="#15803d" {...inkOf(c)} />
      <circle cx="116" cy="250" r="50" fill="#15803d" {...inkOf(c)} />
      <rect x="84" y="330" width="170" height="14" fill="#92400e" {...inkOf(c)} />
      <rect x="92" y="246" width="152" height="86" fill="#b45309" {...inkOf(c)} />
      <path d="M82,246 L168,198 L254,246 Z" fill={p.accent} {...inkOf(c)} />
      <rect x="196" y="262" width="34" height="44" fill="#fde68a" {...inkOf(c)} />
      <Hero c={c} x={140} y={332} s={0.62} arms="point" cape />
      <line x1="186" y1="292" x2="290" y2="360" stroke="#cbd5e1" strokeWidth="9" strokeLinecap="round" />
      <line x1="186" y1="292" x2="290" y2="360" stroke={p.ink} strokeWidth="2" strokeLinecap="round" />
      <line x1="288" y1="360" x2="318" y2="414" stroke="#fde047" strokeWidth="3" strokeDasharray="4 6" />
      <Hill c={c} y={452} />
      <Glow x={324} y={438} r={46} color={p.pop} />
      <Star c={c} x={324} y={438} R={20} r={8} fill={p.pop} />
      <Sparkles pts={[[270, 410], [352, 400], [300, 470]]} color="#fff" />
    </g>
  );
}

function KidBoots(c: Ctx) {
  const { pal: p } = c;
  const rings: ReactNode[] = [];
  for (let i = 0; i < 4; i++) {
    rings.push(<ellipse key={i} cx="200" cy={f1(488 + i * 8)} rx={f1(60 + i * 22)} ry={f1(10 + i * 3)} fill="none" stroke={p.pop} strokeWidth="3" opacity={f1(0.8 - i * 0.18)} />);
  }
  return (
    <g>
      <Stars color="#fff" count={34} seed={11} maxY={360} />
      <Glow x={330} y={150} r={70} color={p.pop} />
      <Hill c={c} y={474} />
      {rings}
      <Hero c={c} x={200} y={466} s={1.55} arms="out" glowFeet />
      <Sparkles pts={[[80, 380], [330, 330], [120, 250], [300, 230]]} color={p.pop} size={9} />
      <g fill="#a16207" {...inkOf(c)}>
        <ellipse cx="90" cy="430" rx="9" ry="6" />
        <ellipse cx="316" cy="410" rx="7" ry="5" />
        <ellipse cx="360" cy="458" rx="10" ry="6" />
      </g>
    </g>
  );
}

function KidDrone(c: Ctx) {
  const { pal: p } = c;
  return (
    <g>
      <Stars color="#fff" count={26} seed={19} maxY={320} />
      <Hill c={c} y={470} />
      {/* drone beam to the mirror, then the bounce back */}
      <polygon points="130,206 120,214 290,330 306,318" fill="#ef4444" opacity="0.75" />
      <polygon points="290,326 306,320 150,232 142,246" fill={p.pop} opacity="0.85" />
      {/* drone */}
      <g transform="translate(112 196)">
        <ellipse cx="0" cy="0" rx="46" ry="22" fill="#1f2937" {...inkOf(c)} />
        <ellipse cx="0" cy="-4" rx="30" ry="12" fill="#374151" />
        <circle cx="10" cy="6" r="9" fill="#ef4444" {...inkOf(c)} />
        <circle cx="10" cy="6" r="3" fill="#fff" />
        <line x1="-38" y1="-18" x2="-60" y2="-34" stroke={p.ink} strokeWidth="4" />
        <line x1="38" y1="-18" x2="60" y2="-34" stroke={p.ink} strokeWidth="4" />
        <ellipse cx="-62" cy="-36" rx="22" ry="4" fill="#9ca3af" {...inkOf(c)} />
        <ellipse cx="62" cy="-36" rx="22" ry="4" fill="#9ca3af" {...inkOf(c)} />
      </g>
      {/* mirror */}
      <rect x="293" y="396" width="10" height="76" fill="#78350f" {...inkOf(c)} />
      <ellipse cx="298" cy="350" rx="50" ry="64" fill="#7dd3fc" {...inkOf(c)} />
      <ellipse cx="298" cy="350" rx="38" ry="52" fill="#e0f2fe" opacity="0.8" />
      <path d="M278,320 Q296,300 318,326" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <Hero c={c} x={96} y={500} s={1.18} arms="point" />
      {/* star shield */}
      <circle cx="168" cy="402" r="38" fill={p.suit2} {...inkOf(c)} />
      <circle cx="168" cy="402" r="30" fill={p.suit} stroke="#fff" strokeWidth="2.5" />
      <Star c={c} x={168} y={402} R={20} r={8.5} fill={p.pop} />
    </g>
  );
}

function KidReturn(c: Ctx) {
  const { pal: p } = c;
  return (
    <g>
      <Stars color="#fff" count={30} seed={23} maxY={260} />
      <Cloud x={296} y={118} fill="#fbcfe8" opacity={0.7} />
      {/* star trail going back up */}
      <path d="M180,330 Q210,240 200,170" fill="none" stroke={p.pop} strokeWidth="6" strokeDasharray="2 12" strokeLinecap="round" />
      <Glow x={200} y={150} r={82} color={p.pop} />
      <Star c={c} x={200} y={150} R={38} r={17} fill={p.pop} />
      {/* house */}
      <rect x="244" y="288" width="150" height="190" fill="#fcd9a8" {...inkOf(c)} />
      <path d="M234,290 L319,230 L404,290 Z" fill={p.accent} {...inkOf(c)} />
      <rect x="266" y="318" width="68" height="62" fill="#fde68a" {...inkOf(c)} />
      <line x1="300" y1="318" x2="300" y2="380" stroke={p.ink} strokeWidth="3" />
      <ellipse cx="284" cy="360" rx="10" ry="4" fill="#fff" stroke={p.ink} strokeWidth="2" />
      <ellipse cx="318" cy="360" rx="10" ry="4" fill="#fff" stroke={p.ink} strokeWidth="2" />
      <circle cx="302" cy="336" r="13" fill="#e9c4a0" {...inkOf(c)} />
      <path d="M288,334 Q302,316 316,334 Q302,328 288,334 Z" fill="#7c2d12" />
      <rect x="338" y="400" width="34" height="78" fill="#92400e" {...inkOf(c)} />
      <Hill c={c} y={452} />
      <Hero c={c} x={120} y={506} s={1.3} arms="up" />
    </g>
  );
}

function DadCover(c: Ctx) {
  const { pal: p } = c;
  return (
    <g>
      <Rays cx={200} cy={330} n={20} color="#fff" opacity={0.28} />
      <g fill={p.suit2} {...inkOf(c)}>
        <rect x="10" y="352" width="46" height="110" />
        <rect x="64" y="318" width="38" height="144" />
        <rect x="300" y="332" width="50" height="130" />
        <rect x="346" y="368" width="44" height="94" />
      </g>
      <Hill c={c} y={462} />
      <Glow x={282} y={238} r={52} color={p.pop} />
      <Hero c={c} x={200} y={512} s={1.4} arms="hold" hold={<Spatula c={c} />} />
      <Sparkles pts={[[96, 250], [330, 190], [60, 180]]} color="#fff" size={11} />
    </g>
  );
}

function DadKitchen(c: Ctx) {
  const { pal: p } = c;
  return (
    <g>
      <rect width="400" height="520" fill="#fde68a" />
      <rect x="28" y="108" width="116" height="118" fill="#bae6fd" {...inkOf(c)} />
      <line x1="86" y1="108" x2="86" y2="226" stroke={p.ink} strokeWidth="4" />
      <line x1="28" y1="167" x2="144" y2="167" stroke={p.ink} strokeWidth="4" />
      <circle cx="116" cy="136" r="14" fill={p.pop} />
      <Clock c={c} x={330} y={150} r={36} h={7} m={15} />
      <rect x="0" y="392" width="400" height="128" fill={p.ground} {...inkOf(c)} />
      <rect x="0" y="380" width="400" height="16" fill="#e5e7eb" {...inkOf(c)} />
      {/* burning toaster */}
      <circle cx="104" cy="292" r="14" fill="#6b7280" opacity="0.6" />
      <circle cx="116" cy="262" r="19" fill="#6b7280" opacity="0.55" />
      <circle cx="98" cy="226" r="24" fill="#6b7280" opacity="0.5" />
      <rect x="60" y="330" width="78" height="50" rx="10" fill="#cbd5e1" {...inkOf(c)} />
      <rect x="72" y="318" width="22" height="22" fill="#78350f" {...inkOf(c)} />
      <rect x="104" y="318" width="22" height="22" fill="#78350f" {...inkOf(c)} />
      <path d="M72,320 C76,300 82,308 84,292 C92,306 94,310 94,320 Z" fill="#f97316" />
      <path d="M104,320 C108,304 114,310 116,296 C122,308 126,312 126,320 Z" fill={p.pop} />
      <Hero c={c} x={176} y={520} s={1.32} arms="up" civ />
      <Kid c={c} x={316} y={520} s={1.55} shirt="#ef4444" skin="#d9a066" arms="up" />
      <Cleat c={c} x={346} y={290} s={1.1} rot={-20} />
    </g>
  );
}

function DadGarage(c: Ctx) {
  const { pal: p } = c;
  const panels: ReactNode[] = [];
  for (let i = 0; i < 4; i++) panels.push(<rect key={i} x="28" y={f1(100 + i * 62)} width="344" height="60" fill="#475569" {...inkOf(c)} />);
  return (
    <g>
      <rect width="400" height="520" fill="#1e293b" />
      {panels}
      <Rays cx={200} cy={340} n={22} color={p.pop} opacity={0.3} />
      <rect x="0" y="478" width="400" height="42" fill="#64748b" {...inkOf(c)} />
      <Glow x={290} y={250} r={70} color={p.pop} />
      <Hero c={c} x={190} y={512} s={1.5} arms="hold" hold={<Spatula c={c} />} />
      <Sparkles pts={[[70, 260], [110, 360], [330, 180], [60, 180], [340, 330]]} color="#fff" size={12} />
    </g>
  );
}

function DadMonster(c: Ctx) {
  const { pal: p } = c;
  return (
    <g>
      <Rays cx={90} cy={340} n={18} color="#fff" opacity={0.25} />
      <path d="M0,430 L400,400 L400,520 L0,520 Z" fill="#6b7280" {...inkOf(c)} />
      {/* shockwave */}
      <g fill="none" stroke={p.pop} strokeLinecap="round" strokeWidth="8">
        <path d="M168,326 Q190,356 168,386" />
        <path d="M196,308 Q232,356 196,404" />
        <path d="M226,292 Q276,356 226,422" />
      </g>
      {/* monster */}
      <g transform="translate(300 400)">
        <path d="M-84,40 C-96,-30 -50,-96 0,-96 C60,-96 96,-30 82,40 Z" fill="#7c3aed" {...inkOf(c)} />
        <circle cx="-26" cy="-46" r="16" fill="#fff" {...inkOf(c)} />
        <circle cx="26" cy="-46" r="16" fill="#fff" {...inkOf(c)} />
        <path d="M-40,-48 Q-26,-40 -12,-48" fill="#7c3aed" stroke={p.ink} strokeWidth={c.sw * 0.7} />
        <path d="M14,-48 Q26,-40 38,-48" fill="#7c3aed" stroke={p.ink} strokeWidth={c.sw * 0.7} />
        <circle cx="-24" cy="-44" r="4" fill={p.ink} />
        <circle cx="28" cy="-44" r="4" fill={p.ink} />
        <path d="M-24,-8 Q0,10 28,-8" fill="#4c1d95" {...inkOf(c)} />
        <Clock c={c} x={0} y={14} r={16} h={9} m={5} />
        <rect x="-72" y="30" width="88" height="28" rx="8" fill="#fff" {...inkOf(c)} transform="rotate(-6)" />
        <text x="-66" y="50" fontFamily={FONT} fontSize="17" fill={p.accent} transform="rotate(-6)">
          5 MORE MIN...
        </text>
        <text x="56" y="-82" fontFamily={FONT} fontSize="26" fill="#fff" stroke={p.ink} strokeWidth="1">
          Zzz
        </text>
      </g>
      <Hero c={c} x={100} y={510} s={1.4} arms="point" />
      <Sparkles pts={[[170, 450], [240, 470]]} color={p.pop} size={10} />
    </g>
  );
}

function DadSchool(c: Ctx) {
  const { pal: p } = c;
  return (
    <g>
      <Rays cx={200} cy={150} n={20} color="#fff" opacity={0.25} />
      <Cloud x={40} y={130} fill="#fff" opacity={0.9} />
      <rect x="60" y="230" width="300" height="220" fill="#b45309" {...inkOf(c)} />
      <path d="M44,232 L210,168 L376,232 Z" fill="#7f1d1d" {...inkOf(c)} />
      <rect x="176" y="330" width="70" height="120" fill="#78350f" {...inkOf(c)} />
      <line x1="211" y1="330" x2="211" y2="450" stroke={p.ink} strokeWidth="3" />
      <g fill="#bae6fd" {...inkOf(c)}>
        <rect x="82" y="266" width="62" height="50" />
        <rect x="278" y="266" width="62" height="50" />
        <rect x="82" y="352" width="62" height="50" />
        <rect x="278" y="352" width="62" height="50" />
      </g>
      {/* bell */}
      <line x1="170" y1="170" x2="170" y2="150" stroke={p.ink} strokeWidth="4" />
      <path d="M150,198 C150,170 160,154 172,154 C184,154 194,170 194,198 Z" fill={p.pop} {...inkOf(c)} />
      <circle cx="172" cy="202" r="6" fill={p.ink} />
      <g stroke={p.accent} strokeWidth="4" strokeLinecap="round">
        <line x1="136" y1="166" x2="126" y2="160" />
        <line x1="132" y1="186" x2="120" y2="188" />
        <line x1="208" y1="166" x2="218" y2="160" />
        <line x1="212" y1="186" x2="224" y2="188" />
      </g>
      <Clock c={c} x={262} y={196} r={20} h={8} m={0} />
      <rect x="0" y="446" width="400" height="74" fill="#9ca3af" {...inkOf(c)} />
      <Kid c={c} x={262} y={500} s={1.3} shirt="#ec4899" skin="#c68642" hair="#1f1209" />
      <Kid c={c} x={316} y={506} s={1.05} shirt="#22c55e" skin="#d9a066" />
      <Hero c={c} x={104} y={512} s={1.3} arms="out" />
    </g>
  );
}

function TeacherCover(c: Ctx) {
  const { pal: p } = c;
  return (
    <g>
      <Rays cx={200} cy={330} n={18} color="#fff" opacity={0.18} />
      <Chalkboard c={c} x={34} y={170} w={332} h={220} />
      <g fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.85">
        <path d="M60,206 l16,-22 l16,22 z" />
        <circle cx="330" cy="212" r="14" />
        <path d="M60,350 l24,0 m-12,-12 l0,24" />
        <path d="M310,340 q14,-20 28,0 q14,20 28,0" />
      </g>
      <text x="108" y="248" fontFamily={FONT} fontSize="30" fill="#fff" opacity="0.8">
        1/2 + 1/4 = ?
      </text>
      <rect x="0" y="468" width="400" height="52" fill={p.ground} {...inkOf(c)} />
      <Glow x={274} y={246} r={54} color={p.pop} />
      <Hero c={c} x={200} y={512} s={1.4} arms="hold" hold={<Marker c={c} />} />
      <Sparkles pts={[[88, 300], [320, 290], [106, 410], [310, 410]]} color={p.pop} size={10} />
    </g>
  );
}

function TeacherFog(c: Ctx) {
  const { pal: p } = c;
  return (
    <g>
      <rect width="400" height="520" fill="#ffedd5" />
      <Chalkboard c={c} x={170} y={100} w={210} h={130} />
      <text x="188" y="168" fontFamily={FONT} fontSize="26" fill="#fff" opacity="0.8">
        MONDAY
      </text>
      <rect x="0" y="440" width="400" height="80" fill={p.ground} {...inkOf(c)} />
      {/* sleepy students on desks */}
      <rect x="196" y="388" width="84" height="12" fill="#b45309" {...inkOf(c)} />
      <rect x="296" y="400" width="84" height="12" fill="#b45309" {...inkOf(c)} />
      <circle cx="226" cy="368" r="18" fill="#d9a066" {...inkOf(c)} />
      <circle cx="334" cy="380" r="18" fill="#f1c9a5" {...inkOf(c)} />
      <path d="M208,360 Q226,342 244,360 Z" fill="#3b2417" />
      <path d="M316,372 Q334,354 352,372 Z" fill="#7c2d12" />
      <text x="248" y="350" fontFamily={FONT} fontSize="22" fill="#6b7280">
        z z
      </text>
      <text x="356" y="360" fontFamily={FONT} fontSize="20" fill="#6b7280">
        z
      </text>
      {/* fog */}
      <g fill="#6b7280" opacity="0.55">
        <circle cx="300" cy="300" r="60" />
        <circle cx="360" cy="330" r="54" />
        <circle cx="250" cy="340" r="52" />
        <circle cx="330" cy="420" r="62" />
        <circle cx="220" cy="430" r="56" />
      </g>
      {/* patience aura */}
      <Glow x={100} y={380} r={150} color={p.pop} />
      <circle cx="100" cy="380" r="130" fill="none" stroke={p.accent} strokeWidth="6" strokeDasharray="10 8" opacity="0.7" />
      <Hero c={c} x={100} y={514} s={1.35} arms="point" civ />
    </g>
  );
}

function TeacherMarker(c: Ctx) {
  const { pal: p } = c;
  const lines: ReactNode[] = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    lines.push(<line key={i} x1={f1(272 + Math.cos(a) * 60)} y1={f1(250 + Math.sin(a) * 60)} x2={f1(272 + Math.cos(a) * 96)} y2={f1(250 + Math.sin(a) * 96)} stroke={p.pop} strokeWidth="4" strokeLinecap="round" />);
  }
  return (
    <g>
      <Chalkboard c={c} x={20} y={110} w={360} h={300} />
      <g fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.5">
        <path d="M46,160 h70 m-35,-18 v36" />
        <path d="M46,330 q30,-40 60,0" />
      </g>
      {lines}
      <Glow x={272} y={250} r={90} color={p.pop} />
      <rect x="0" y="470" width="400" height="50" fill={p.ground} {...inkOf(c)} />
      <Hero c={c} x={190} y={512} s={1.55} arms="hold" hold={<Marker c={c} />} />
      <Sparkles pts={[[70, 250], [330, 140], [90, 420], [350, 400]]} color={p.pop} size={12} />
    </g>
  );
}

function TeacherRocket(c: Ctx) {
  const { pal: p } = c;
  return (
    <g>
      <rect width="400" height="520" fill="#ffedd5" />
      <Chalkboard c={c} x={20} y={96} w={360} h={170} />
      <text x="46" y="150" fontFamily={FONT} fontSize="38" fill="#fff" opacity="0.9">
        1/2 + 1/4 = 3/4
      </text>
      <rect x="0" y="456" width="400" height="64" fill={p.ground} {...inkOf(c)} />
      {/* flame */}
      <path d="M180,380 C170,430 190,450 210,470 C230,450 250,430 240,380 Z" fill="#f97316" {...inkOf(c)} />
      <path d="M192,384 C188,420 204,436 210,448 C218,436 232,420 228,384 Z" fill={p.pop} />
      {/* rocket */}
      <g transform="translate(210 250)">
        <path d="M-30,-8 L-62,56 L-30,40 Z" fill={p.accent} {...inkOf(c)} />
        <path d="M30,-8 L62,56 L30,40 Z" fill={p.accent} {...inkOf(c)} />
        <path d="M0,-92 C36,-60 36,0 30,64 L-30,64 C-36,0 -36,-60 0,-92 Z" fill="#fff" {...inkOf(c)} />
        <circle cx="0" cy="-20" r="15" fill="#7dd3fc" {...inkOf(c)} />
        <path d="M-12,-66 Q0,-100 12,-66 Q0,-78 -12,-66 Z" fill="#ef4444" />
        <text x="-18" y="48" fontFamily={FONT} fontSize="20" fill={p.accent}>
          3/4
        </text>
      </g>
      <Sparkles pts={[[70, 330], [340, 320], [320, 250]]} color={p.pop} size={10} />
      <Kid c={c} x={60} y={512} s={1.25} shirt="#3b82f6" skin="#d9a066" arms="up" />
      <Kid c={c} x={128} y={520} s={1.1} shirt="#a855f7" skin="#8a5a3b" hair="#1f1209" arms="up" />
      <Kid c={c} x={290} y={518} s={1.15} shirt="#22c55e" skin="#f1c9a5" hair="#7c2d12" arms="up" />
      <Hero c={c} x={348} y={516} s={1.15} arms="point" />
    </g>
  );
}

function TeacherFair(c: Ctx) {
  const { pal: p } = c;
  const confetti: ReactNode[] = [];
  const r = rand(5);
  const cols = [p.accent, p.suit, "#ef4444", "#3b82f6", p.pop];
  for (let i = 0; i < 34; i++) {
    confetti.push(<rect key={i} x={f1(r() * 400)} y={f1(90 + r() * 260)} width="7" height="11" fill={cols[i % cols.length]} transform={`rotate(${Math.round(r() * 90)} ${f1(r() * 400)} 200)`} opacity="0.9" />);
  }
  return (
    <g>
      <rect width="400" height="520" fill="#fef3c7" />
      <path d="M0,100 L400,100 L400,128 L0,128 Z" fill={p.suit} {...inkOf(c)} />
      <text x="82" y="124" fontFamily={FONT} fontSize="26" fill="#fff">
        SCIENCE FAIR
      </text>
      <g fill={p.accent}>
        <path d="M20,128 l16,0 l-8,26 z" />
        <path d="M70,128 l16,0 l-8,26 z" />
        <path d="M314,128 l16,0 l-8,26 z" />
        <path d="M364,128 l16,0 l-8,26 z" />
      </g>
      {confetti}
      <rect x="0" y="456" width="400" height="64" fill={p.ground} {...inkOf(c)} />
      {/* trophy */}
      <Glow x={200} y={252} r={80} color={p.pop} />
      <path d="M160,208 L240,208 C240,262 222,284 200,286 C178,284 160,262 160,208 Z" fill="#fbbf24" {...inkOf(c)} />
      <path d="M160,218 C130,218 130,254 164,256" fill="none" stroke="#fbbf24" strokeWidth="9" />
      <path d="M240,218 C270,218 270,254 236,256" fill="none" stroke="#fbbf24" strokeWidth="9" />
      <rect x="192" y="284" width="16" height="32" fill="#f59e0b" {...inkOf(c)} />
      <rect x="168" y="314" width="64" height="16" rx="3" fill="#92400e" {...inkOf(c)} />
      <Star c={c} x={200} y={248} R={18} r={8} fill="#fff" />
      {/* volcano */}
      <path d="M30,420 L70,350 L110,420 Z" fill="#92400e" {...inkOf(c)} />
      <path d="M58,350 C60,330 66,336 70,320 C76,336 82,330 82,350 Z" fill="#ef4444" />
      <Kid c={c} x={290} y={506} s={1.3} shirt="#3b82f6" skin="#d9a066" arms="up" />
      <Kid c={c} x={348} y={496} s={1.1} shirt="#a855f7" skin="#8a5a3b" hair="#1f1209" arms="up" />
      <Hero c={c} x={150} y={516} s={1.35} arms="up" />
    </g>
  );
}

function GpCover(c: Ctx) {
  const { pal: p } = c;
  return (
    <g>
      <Rays cx={200} cy={300} n={22} color="#fff" opacity={0.35} />
      <circle cx="200" cy="300" r="170" fill={p.paper} opacity="0.55" {...inkOf(c)} />
      <Clock c={c} x={200} y={300} r={150} h={4} m={0} face={p.paper} />
      <rect x="0" y="470" width="400" height="50" fill={p.ground} {...inkOf(c)} />
      <Hero c={c} x={200} y={514} s={1.4} arms="out" />
      <g transform="translate(200 360)">
        <PocketWatch c={c} r={26} />
      </g>
    </g>
  );
}

function GpWorkshop(c: Ctx) {
  const { pal: p } = c;
  return (
    <g>
      <rect width="400" height="520" fill="#92400e" />
      <rect x="0" y="0" width="400" height="520" fill="#fbbf24" opacity="0.18" />
      {/* sunset window */}
      <rect x="236" y="100" width="140" height="170" fill="#fb923c" {...inkOf(c)} />
      <circle cx="306" cy="238" r="46" fill="#fde047" />
      <rect x="236" y="238" width="140" height="32" fill="#7c2d12" />
      <line x1="306" y1="100" x2="306" y2="270" stroke={p.ink} strokeWidth="5" />
      <line x1="236" y1="185" x2="376" y2="185" stroke={p.ink} strokeWidth="5" />
      {/* wall of clocks */}
      <Clock c={c} x={64} y={140} r={34} h={5} m={55} />
      <Clock c={c} x={142} y={176} r={26} h={6} m={0} />
      <Clock c={c} x={52} y={232} r={24} h={3} m={20} />
      <Clock c={c} x={134} y={256} r={36} h={6} m={0} />
      <g stroke={p.pop} strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M168,128 q14,-14 28,0" />
        <path d="M176,108 q22,-22 44,0" />
      </g>
      <rect x="0" y="420" width="400" height="100" fill="#78350f" {...inkOf(c)} />
      <rect x="0" y="410" width="400" height="16" fill="#d97706" {...inkOf(c)} />
      <g fill="#cbd5e1" {...inkOf(c)}>
        <rect x="270" y="384" width="30" height="26" />
        <rect x="316" y="394" width="40" height="16" />
      </g>
      <Hero c={c} x={150} y={516} s={1.45} arms="down" civ />
    </g>
  );
}

function GpParade(c: Ctx) {
  const { pal: p } = c;
  const rings: ReactNode[] = [];
  for (let i = 0; i < 4; i++) rings.push(<circle key={i} cx="268" cy="312" r={90 + i * 26} fill="none" stroke={p.accent} strokeWidth="4" strokeDasharray="4 10" opacity={f1(0.8 - i * 0.16)} />);
  return (
    <g>
      <rect width="400" height="520" fill="#fde68a" />
      <g fill="#a16207" {...inkOf(c)}>
        <rect x="0" y="170" width="90" height="290" />
        <rect x="96" y="210" width="70" height="250" />
        <rect x="320" y="190" width="80" height="270" />
      </g>
      <rect x="0" y="446" width="400" height="74" fill="#44403c" {...inkOf(c)} />
      {rings}
      {/* float */}
      <g transform="rotate(-8 268 340)">
        <rect x="190" y="268" width="170" height="108" rx="10" fill={p.accent} {...inkOf(c)} />
        <rect x="190" y="268" width="170" height="24" fill="#fff" {...inkOf(c)} />
        <Star c={c} x={275} y={332} R={30} r={13} fill={p.pop} />
        <circle cx="222" cy="388" r="22" fill={p.ink} />
        <circle cx="330" cy="388" r="22" fill={p.ink} />
        <circle cx="222" cy="388" r="9" fill="#9ca3af" />
        <circle cx="330" cy="388" r="9" fill="#9ca3af" />
      </g>
      <g stroke={p.ink} strokeWidth="2">
        <line x1="210" y1="268" x2="200" y2="226" />
        <line x1="270" y1="268" x2="276" y2="214" />
        <line x1="340" y1="268" x2="352" y2="230" />
      </g>
      <circle cx="198" cy="214" r="18" fill="#ef4444" {...inkOf(c)} />
      <circle cx="276" cy="200" r="18" fill="#3b82f6" {...inkOf(c)} />
      <circle cx="354" cy="218" r="18" fill="#22c55e" {...inkOf(c)} />
      <Kid c={c} x={372} y={470} s={0.8} shirt="#cbd5e1" skin="#d1d5db" hair="#9ca3af" />
      <Hero c={c} x={96} y={516} s={1.45} arms="hold" hold={<PocketWatch c={c} r={30} />} />
    </g>
  );
}

function GpIceCream(c: Ctx) {
  const { pal: p } = c;
  return (
    <g>
      <rect width="400" height="520" fill="#fdba74" />
      <circle cx="200" cy="330" r="130" fill="#fde047" />
      <circle cx="200" cy="330" r="96" fill="#fef9c3" />
      <g fill="#14532d" {...inkOf(c)}>
        <rect x="26" y="300" width="22" height="160" />
        <circle cx="38" cy="276" r="50" />
        <rect x="352" y="320" width="22" height="140" />
        <circle cx="362" cy="294" r="44" />
      </g>
      <rect x="0" y="456" width="400" height="64" fill="#4d7c0f" {...inkOf(c)} />
      <rect x="120" y="428" width="160" height="12" fill="#92400e" {...inkOf(c)} />
      <Hero c={c} x={200} y={514} s={1.42} arms="down" />
      <Kid c={c} x={80} y={516} s={1.25} shirt="#3b82f6" skin="#d9a066" />
      <Kid c={c} x={326} y={516} s={1.2} shirt="#ec4899" skin="#8a5a3b" hair="#1f1209" />
      <g transform="translate(106 398)"><IceCream c={c} /></g>
      <g transform="translate(300 400)"><IceCream c={c} flavor="#a7f3d0" /></g>
      <Sparkles pts={[[260, 250], [140, 240], [330, 200]]} color="#fff" size={8} />
    </g>
  );
}

function BackArt(c: Ctx) {
  const { pal: p } = c;
  return (
    <g>
      <Rays cx={200} cy={260} n={20} color="#fff" opacity={0.18} />
      <Stars color="#fff" count={24} seed={41} maxY={500} />
      <g opacity="0.9">
        <Star c={c} x={200} y={372} R={30} r={13} fill={p.pop === "#ffffff" ? "#fde047" : p.pop} />
      </g>
    </g>
  );
}

function HeroFileArt(c: Ctx) {
  return (
    <g>
      <rect width="400" height="520" fill={c.pal.paper} />
      <Rays cx={200} cy={150} n={20} color={c.pal.sky1} opacity={0.18} />
    </g>
  );
}

const SCENES: Record<ArtKey, (c: Ctx) => ReactNode> = {
  "kid-cover": KidCover,
  "kid-treehouse": KidTreehouse,
  "kid-boots": KidBoots,
  "kid-drone": KidDrone,
  "kid-return": KidReturn,
  "dad-cover": DadCover,
  "dad-kitchen": DadKitchen,
  "dad-garage": DadGarage,
  "dad-monster": DadMonster,
  "dad-school": DadSchool,
  "teacher-cover": TeacherCover,
  "teacher-fog": TeacherFog,
  "teacher-marker": TeacherMarker,
  "teacher-rocket": TeacherRocket,
  "teacher-fair": TeacherFair,
  "gp-cover": GpCover,
  "gp-workshop": GpWorkshop,
  "gp-parade": GpParade,
  "gp-icecream": GpIceCream,
  back: BackArt,
  "hero-file": HeroFileArt,
};

const STROKE: Record<ArtStyle, number> = { saturday: 3, silver: 3.5, modern: 1.6, golden: 4.8 };

export default function ComicArt({
  scene,
  palette,
  skin,
  variant,
  style,
  alt,
  className,
}: {
  scene: ArtKey;
  palette: Palette;
  skin: string;
  variant: HeroVariant;
  style: ArtStyle;
  alt: string;
  className?: string;
}) {
  const raw = useId();
  const uid = "ca" + raw.replace(/[^a-zA-Z0-9]/g, "");
  const ctx: Ctx = { pal: palette, skin, variant, style, sw: STROKE[style], uid };
  const draw = SCENES[scene];
  const dots = style === "silver" ? 0.22 : style === "golden" ? 0.16 : style === "saturday" ? 0.07 : 0;

  return (
    <svg
      viewBox="0 0 400 520"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label={alt}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={palette.sky1} />
          <stop offset="1" stopColor={palette.sky2} />
        </linearGradient>
        <pattern id={`${uid}-ht`} width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="1.6" fill={palette.ink} />
        </pattern>
      </defs>
      <rect width="400" height="520" fill={`url(#${uid}-sky)`} />
      {draw(ctx)}
      {style === "golden" && <rect width="400" height="520" fill={palette.paper} opacity="0.2" />}
      {dots > 0 && <rect width="400" height="520" fill={`url(#${uid}-ht)`} opacity={dots} />}
    </svg>
  );
}
