"use client";

import ComicArt from "@/components/ComicArt";
import type { Bubble, ComicPage, Panel, SampleComic } from "@/data/sampleComics";

/**
 * One page face of a sample comic. Everything is sized with container units (cqw),
 * so the page looks the same on a phone and on a big screen.
 */

export function pageLabel(comic: SampleComic, index: number): string {
  const p = comic.pages[index];
  if (!p) return "";
  if (comic.pageLabels?.[index]) return comic.pageLabels[index];
  if (p.kind === "photo-hero") return "From photo to hero";
  if (p.kind === "cover") return "Cover";
  if (p.kind === "back") return "Back cover";
  if (p.kind === "hero-file") return "Hero file";
  let n = 0;
  for (let i = 0; i <= index; i++) if (comic.pages[i].kind === "panels") n++;
  return `Page ${n}`;
}

function BubbleView({ b, scale, accent }: { b: Bubble; scale: number; accent: string }) {
  const robot = b.kind === "robot";
  const shout = b.kind === "shout";
  const tailPos: Record<Bubble["tail"], React.CSSProperties> = {
    bl: { left: "14%", bottom: "-1.9cqw", borderRight: "0.5cqw solid #000", borderBottom: "0.5cqw solid #000" },
    br: { right: "14%", bottom: "-1.9cqw", borderRight: "0.5cqw solid #000", borderBottom: "0.5cqw solid #000" },
    tl: { left: "14%", top: "-1.9cqw", borderLeft: "0.5cqw solid #000", borderTop: "0.5cqw solid #000" },
    tr: { right: "14%", top: "-1.9cqw", borderLeft: "0.5cqw solid #000", borderTop: "0.5cqw solid #000" },
  };
  return (
    <div
      className="absolute text-black"
      style={{
        left: `${b.x}%`,
        top: `${b.y}%`,
        width: `${b.w}%`,
        fontSize: `${3.5 * scale}cqw`,
        lineHeight: 1.18,
        transform: shout ? "rotate(-1.5deg)" : undefined,
        zIndex: 5,
      }}
    >
      <div
        className="relative bg-white"
        style={{
          border: `${shout ? 0.8 : 0.5}cqw solid #000`,
          borderRadius: robot ? "0.8cqw" : shout ? "1.2cqw" : "3.2cqw",
          padding: "1.8cqw 2.4cqw",
          boxShadow: shout ? "0.8cqw 0.8cqw 0 #000" : "0.4cqw 0.4cqw 0 rgba(0,0,0,0.9)",
          fontFamily: robot ? "ui-monospace, Menlo, monospace" : undefined,
        }}
      >
        {b.speaker && (
          <span className="comic-font block uppercase" style={{ fontSize: "0.78em", color: accent, letterSpacing: "0.06em" }}>
            {b.speaker}
          </span>
        )}
        <span className={shout ? "font-extrabold" : "font-bold"}>{b.text}</span>
        <span
          aria-hidden
          className="absolute bg-white"
          style={{ width: "3cqw", height: "3cqw", transform: "rotate(45deg)", ...tailPos[b.tail] }}
        />
      </div>
    </div>
  );
}

function PanelFrame({ panel, comic, single }: { panel: Panel; comic: SampleComic; single: boolean }) {
  const scale = comic.bubbleScale;
  return (
    <div className="relative min-h-0 flex-1 overflow-hidden" style={{ border: "0.9cqw solid #000", background: "#000" }}>
      <ComicArt
        scene={panel.scene}
        palette={comic.palette}
        skin={comic.skin}
        variant={comic.variant}
        style={comic.artStyle}
        alt={panel.alt}
        className="absolute inset-0 h-full w-full"
      />
      <div
        className="absolute left-0 top-0 z-[6] bg-[#fde047] text-black"
        style={{
          maxWidth: single ? "74%" : "80%",
          border: "0.5cqw solid #000",
          borderLeft: 0,
          borderTop: 0,
          padding: "1.3cqw 2.2cqw",
          fontSize: `${2.9 * Math.min(scale, 1.25)}cqw`,
          lineHeight: 1.2,
          fontWeight: 800,
        }}
      >
        {panel.caption}
      </div>
      {panel.sfx && (
        <div
          aria-hidden
          className="comic-font absolute z-[4] whitespace-nowrap"
          style={{
            left: `${panel.sfx.x}%`,
            top: `${panel.sfx.y}%`,
            transform: `rotate(${panel.sfx.rotate}deg)`,
            fontSize: `${10.5 * (panel.sfx.size ?? 1)}cqw`,
            color: comic.palette.pop === "#ffffff" ? "#fde047" : comic.palette.pop,
            WebkitTextStroke: "0.9cqw #000",
            paintOrder: "stroke fill",
            textShadow: "0.7cqw 0.7cqw 0 #000",
          }}
        >
          {panel.sfx.text}
        </div>
      )}
      {panel.bubbles.map((b, i) => (
        <BubbleView key={i} b={b} scale={scale} accent={comic.palette.accent === "#1e3a8a" ? "#1e3a8a" : comic.palette.accent} />
      ))}
    </div>
  );
}

function Cover({ comic }: { comic: SampleComic }) {
  const scene = ({ kids: "kid-cover", dad: "dad-cover", teacher: "teacher-cover", grandparent: "gp-cover" } as const)[comic.id];
  const long = comic.title.length > 34;
  return (
    <div className="relative h-full w-full" style={{ background: "#000" }}>
      {comic.coverArt ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={comic.coverArt.src}
          alt={comic.coverArt.alt}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: "center top" }}
          draggable={false}
        />
      ) : (
        <ComicArt
          scene={scene}
          palette={comic.palette}
          skin={comic.skin}
          variant={comic.variant}
          style={comic.artStyle}
          alt={`Cover of ${comic.title}`}
          className="absolute inset-0 h-full w-full"
        />
      )}
      <div
        className="comic-font absolute left-[4%] right-[4%] top-[3%] z-[5] text-center text-black"
        style={{
          background: "#fde047",
          border: "0.9cqw solid #000",
          boxShadow: "1cqw 1cqw 0 #000",
          padding: "1.6cqw 2cqw 1.2cqw",
          fontSize: comic.coverArt ? (long ? "5.6cqw" : "6.8cqw") : long ? "7.2cqw" : "9cqw",
          lineHeight: 1.02,
          transform: "rotate(-1.5deg)",
        }}
      >
        {comic.title}
      </div>
      <div
        className="absolute inset-x-0 bottom-0 z-[5] flex items-center justify-between text-white"
        style={{ background: "linear-gradient(to top, rgba(0,0,0,0.88), rgba(0,0,0,0))", padding: "7cqw 4.5cqw 3.4cqw", fontSize: "3.6cqw" }}
      >
        <span className="comic-font" style={{ fontSize: "6.4cqw", letterSpacing: "0.04em", color: "#fde047" }}>
          {comic.alias.toUpperCase()}
        </span>
        <span className="font-bold opacity-90" style={{ textAlign: "right" }}>
          Starring {comic.heroName}
          {comic.heroAge ? ` (${comic.heroAge})` : ""}
        </span>
      </div>
    </div>
  );
}

function HeroFile({ comic }: { comic: SampleComic }) {
  const rows: [string, string][] = [
    ["Hero", comic.heroName + (comic.heroAge ? `, ${comic.heroAge}` : "")],
    ["Alias", comic.alias],
    ["Superpower", comic.superpower],
    ["Weakness", comic.weakness],
  ];
  if (comic.catchphrase) rows.push(["Catchphrase", `"${comic.catchphrase}"`]);
  const big = comic.bubbleScale;
  return (
    <div className="relative h-full w-full" style={{ background: comic.palette.paper }}>
      <ComicArt
        scene="hero-file"
        palette={comic.palette}
        skin={comic.skin}
        variant={comic.variant}
        style={comic.artStyle}
        alt="Hero file page"
        className="absolute inset-0 h-full w-full"
      />
      <div className="absolute inset-[5%] z-[2] flex flex-col text-black" style={{ border: "0.9cqw solid #000", background: "rgba(255,255,255,0.88)", padding: "4cqw" }}>
        <div className="comic-font" style={{ fontSize: "9cqw", color: comic.palette.accent, lineHeight: 1 }}>
          HERO FILE
        </div>
        <div className="mt-[3cqw] flex flex-col gap-[3cqw]" style={{ fontSize: `${3.6 * big}cqw`, lineHeight: 1.2 }}>
          {rows.map(([k, v]) => (
            <div key={k}>
              <div className="comic-font uppercase" style={{ fontSize: "0.8em", letterSpacing: "0.06em", color: comic.palette.accent }}>
                {k}
              </div>
              <div className="font-bold">{v}</div>
            </div>
          ))}
        </div>
        <div className="mt-auto text-right font-bold opacity-70" style={{ fontSize: "2.6cqw" }}>
          Printed at {comic.bubblePt}pt or larger
        </div>
      </div>
    </div>
  );
}

function PhotoHero({ page, comic }: { page: Extract<ComicPage, { kind: "photo-hero" }>; comic: SampleComic }) {
  return (
    <div className="relative flex h-full w-full flex-col items-center text-black" style={{ background: comic.palette.paper, padding: "6cqw 6cqw 5cqw" }}>
      <div aria-hidden className="halftone-light pointer-events-none absolute inset-0 opacity-30" />
      <div className="comic-font relative text-center" style={{ fontSize: "8cqw", lineHeight: 1, color: comic.palette.accent }}>
        ONE PHOTO
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={page.photo}
        alt={`The photo of ${page.name} that was sent`}
        className="relative mt-[3cqw] -rotate-3 bg-white object-cover"
        style={{ width: "40cqw", height: "40cqw", padding: "1.6cqw 1.6cqw 5cqw", border: "0.5cqw solid #000", boxShadow: "1cqw 1cqw 0 #000" }}
        draggable={false}
      />
      <div aria-hidden className="comic-font relative" style={{ fontSize: "10cqw", lineHeight: 1, marginTop: "1cqw" }}>
        ↓
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={page.hero}
        alt={`${page.name} drawn as a cartoon superhero`}
        className="relative rotate-2 object-cover object-top"
        style={{ width: "54cqw", flex: "1 1 0", minHeight: 0, border: "0.8cqw solid #000", boxShadow: "1.2cqw 1.2cqw 0 #000" }}
        draggable={false}
      />
      <div className="comic-font relative mt-[3.5cqw] text-center" style={{ fontSize: "7cqw", lineHeight: 1 }}>
        {page.name.toUpperCase()} THE HERO!
      </div>
    </div>
  );
}

function Back({ comic }: { comic: SampleComic }) {
  return (
    <div className="relative h-full w-full" style={{ background: "#000" }}>
      <ComicArt
        scene="back"
        palette={comic.palette}
        skin={comic.skin}
        variant={comic.variant}
        style={comic.artStyle}
        alt="Back cover with a dedication"
        className="absolute inset-0 h-full w-full"
      />
      <div
        className="absolute left-[8%] right-[8%] top-[28%] z-[2] text-center"
        style={{
          background: "linear-gradient(135deg,#fde68a,#d97706 55%,#fcd34d)",
          border: "1.1cqw double #451a03",
          boxShadow: "1.2cqw 1.2cqw 0 rgba(0,0,0,0.85)",
          padding: "6cqw 5cqw",
          color: "#3b1d0e",
        }}
      >
        <div className="comic-font" style={{ fontSize: "5cqw", letterSpacing: "0.12em", opacity: 0.8 }}>
          DEDICATION
        </div>
        <p className="font-serif font-bold italic" style={{ fontSize: `${5 * Math.min(comic.bubbleScale, 1.2)}cqw`, lineHeight: 1.25, marginTop: "3cqw" }}>
          {comic.dedication}
        </p>
      </div>
      <div className="absolute inset-x-0 bottom-[4%] z-[2] flex justify-center">
        <div className="rounded-lg text-center text-white" style={{ background: "rgba(0,0,0,0.72)", padding: "1.6cqw 4cqw", fontSize: "3.2cqw" }}>
          <span className="comic-font" style={{ fontSize: "5cqw", color: "#fde047", letterSpacing: "0.05em" }}>
            KIDVERSE COMICS
          </span>
          <div className="opacity-90">A comic made just for them</div>
        </div>
      </div>
    </div>
  );
}

/** Sample pages that also have a smaller 720px copy (name-720.webp), so phones download about half as much. */
const SMALL_COPIES = new Set(
  ["cover", "page-1", "page-2", "page-3", "the-end", "hero-zone"].map((n) => `/samples/ethan/${n}.webp`),
);

export default function ComicPageView({ comic, page, index }: { comic: SampleComic; page: ComicPage; index: number }) {
  const img = comic.pageImages?.[index];
  return (
    <div className="relative h-full w-full select-none overflow-hidden bg-white" style={{ containerType: "inline-size" }}>
      {img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={img}
          srcSet={SMALL_COPIES.has(img) ? `${img.replace(/\.webp$/, "-720.webp")} 720w, ${img} 1100w` : undefined}
          sizes={SMALL_COPIES.has(img) ? "(max-width: 640px) 92vw, 575px" : undefined}
          decoding="async"
          alt={`${comic.title}, ${pageLabel(comic, index)}`}
          className="h-full w-full object-cover"
          draggable={false}
        />
      ) : page.kind === "cover" ? (
        <Cover comic={comic} />
      ) : page.kind === "back" ? (
        <Back comic={comic} />
      ) : page.kind === "hero-file" ? (
        <HeroFile comic={comic} />
      ) : page.kind === "photo-hero" ? (
        <PhotoHero page={page} comic={comic} />
      ) : (
        <div className="flex h-full w-full flex-col" style={{ background: comic.palette.paper, padding: "3cqw", gap: "3cqw" }}>
          {page.panels.map((p) => (
            <PanelFrame key={p.id} panel={p} comic={comic} single={page.panels.length === 1} />
          ))}
        </div>
      )}
    </div>
  );
}
