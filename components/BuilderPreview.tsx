"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import ComicArt from "@/components/ComicArt";
import ComicPageView from "@/components/ComicPageView";
import EditionTabs from "@/components/EditionTabs";
import { FORMS } from "@/data/builderFields";
import type { Field } from "@/data/builderFields";
import { SAMPLE_COMICS, firstPanelScene } from "@/data/sampleComics";
import type { EditionId, SampleComic } from "@/data/sampleComics";
import { STORIES, ageGroupOf, ageOf, storiesFor } from "@/data/stories";
import { track } from "@/lib/metaPixel";
import { FLAGS, PAYMENT_LINKS, PHOTO_PROMISE, PRICES, PROMISES, SITE, findPromo, money, priceWithCode } from "@/lib/config";

/** The sample hero shown in the live preview card. Oliver is an AI-made test child, not a real customer. */
const EXAMPLE_HERO = {
  name: "Oliver",
  hero: "/preview/oliver-hero.webp",
  heroAlt: "Example hero made from one photo of Oliver, an AI-made sample child",
  photo: "/preview/oliver-photo.webp",
  photoAlt: "The AI-made sample photo of Oliver the hero was made from",
};

type Plan = "heroCard" | "digital" | "printed";
type Mode = "guided" | "write";
type Values = Record<string, string>;

const MAX_PHOTO_MB = 10;

/** Short tips under the photo upload. A good photo is the biggest thing that makes the hero look like the child. */
const PHOTO_TIPS: [string, string][] = [
  ["☀️", "Daylight or a bright room. No dark, yellow or very strong side light."],
  ["🙂", "Face clearly seen and looking at the camera, from the chest up."],
  ["🧢", "No hat, sunglasses, face paint or photo filters."],
  ["👤", "Only your child in the photo, sharp and not blurry."],
  ["😁", "A natural smile, so we can copy their teeth, freckles and glasses."],
];

/** The last order on this device, so a parent who closed the tab can find the preview again. */

const KID_ALIAS: Record<string, string> = {
  "Lightning Speed & Thunder Bolt": "Captain Volt",
  "Cosmic Flight & Star Shield": "Nova Star",
  "Tech Armor & Gadget Drone": "Cyber Kid",
  "Elemental Fire & Ice Control": "Blaze Frost",
};

function initialValues(): Record<EditionId, Values> {
  const out = {} as Record<EditionId, Values>;
  (Object.keys(FORMS) as EditionId[]).forEach((id) => {
    const v: Values = {};
    FORMS[id].fields.forEach((f) => {
      // a select with a placeholder ("Pick the age") starts empty, so the parent has to choose
      v[f.key] = f.kind === "select" && !f.placeholder ? (f.options?.[0]?.value ?? "") : "";
    });
    out[id] = v;
  });
  return out;
}

const MESSAGE_MAX = 200;
const MESSAGE_FROM_MAX = 40;

const inputCls =
  "w-full rounded-lg border-2 border-slate-600 bg-slate-950 px-3 py-2.5 text-base text-white placeholder:text-slate-500 focus:border-yellow-300 focus:outline-none";

function FieldInput({ f, value, values, onChange }: { f: Field; value: string; values: Values; onChange: (v: string) => void }) {
  const id = `fld-${f.key}`;

  if (f.kind === "choice") {
    return (
      <div role="radiogroup" aria-labelledby={`${id}-label`}>
        <span id={`${id}-label`} className="mb-1.5 block text-sm font-bold text-slate-200">
          {f.label}
        </span>
        <div className="grid grid-cols-2 gap-2">
          {f.options?.map((o) => {
            const on = value === o.value;
            return (
              <button
                key={o.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onChange(o.value)}
                className={`rounded-lg border-2 px-3 py-2.5 text-base font-extrabold transition ${
                  on ? "border-black bg-yellow-300 text-black shadow-[3px_3px_0_#000]" : "border-slate-600 bg-slate-950 text-white hover:border-yellow-300"
                }`}
              >
                {o.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (f.kind === "story") {
    const list = storiesFor(values.hero, values.age);
    const group = ageGroupOf(ageOf(values.age));
    return (
      <div role="radiogroup" aria-labelledby={`${id}-label`}>
        <span id={`${id}-label`} className="mb-1.5 block text-sm font-bold text-slate-200">
          {f.label}
          {group && values.hero && (
            <span className="ml-2 font-semibold text-slate-400">
              Stories for {values.hero === "Girl" ? "girls" : "boys"}, {group.label.toLowerCase()}: {group.style.toLowerCase()}
            </span>
          )}
        </span>
        {list.length === 0 ? (
          <p className="rounded-lg border-2 border-dashed border-slate-600 bg-slate-950 px-3 py-3 text-sm text-slate-400">
            Pick girl or boy and the age first. Then you see the stories made for that age.
          </p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {list.map((st) => {
              const on = value === st.villain;
              return (
                <button
                  key={st.villain}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => onChange(st.villain)}
                  className={`rounded-lg border-2 px-3 py-2.5 text-left transition ${
                    on ? "border-black bg-yellow-300 text-black shadow-[3px_3px_0_#000]" : "border-slate-600 bg-slate-950 text-white hover:border-yellow-300"
                  }`}
                >
                  <span className="block text-sm font-extrabold">
                    {st.title}
                    {st.special && (
                      <span className="ml-1.5 rounded bg-pink-500 px-1.5 py-0.5 align-middle text-[0.65rem] font-extrabold uppercase text-white">
                        🦄 Special
                      </span>
                    )}
                  </span>
                  <span className={`block text-xs ${on ? "text-black/75" : "text-slate-400"}`}>{st.blurb}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-slate-200">
        {f.label}
      </label>
      {f.kind === "text" ? (
        <input
          id={id}
          type="text"
          value={value}
          maxLength={f.maxLength}
          placeholder={f.placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={inputCls}
          autoComplete="off"
        />
      ) : (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls}>
          {f.placeholder && (
            <option value="" disabled>
              {f.placeholder}
            </option>
          )}
          {f.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

export default function BuilderPreview({ edition, onEdition }: { edition: EditionId; onEdition: (id: EditionId) => void }) {
  const base = SAMPLE_COMICS[edition];
  const form = FORMS[edition];

  const [mode, setMode] = useState<Mode>("guided");
  const [vals, setVals] = useState<Record<EditionId, Values>>(initialValues);
  const [lines, setLines] = useState<Record<EditionId, string[]>>(() => {
    const o = {} as Record<EditionId, string[]>;
    (Object.keys(FORMS) as EditionId[]).forEach((id) => (o[id] = [...FORMS[id].scriptStarters]));
    return o;
  });
  const [plan, setPlan] = useState<Plan>("digital");
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState<string | null>(null);
  const [promoMsg, setPromoMsg] = useState("");
  const [email, setEmail] = useState("");
  // Optional note from the parent. The PC prints it on a page right after the cover.
  const [message, setMessage] = useState("");
  const [messageFrom, setMessageFrom] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [thumb, setThumb] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [trap, setTrap] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [orderId, setOrderId] = useState("");
  const [error, setError] = useState("");

  const v = vals[edition];
  const setVal = (k: string, value: string) =>
    setVals((p) => {
      const next = { ...p[edition], [k]: value };
      // girl/boy or age changed: keep the story only if it still fits, else take the first story that does
      if (form.fields.some((f) => f.kind === "story") && (k === "hero" || k === "age")) {
        const list = storiesFor(next.hero, next.age);
        if (!list.some((s) => s.villain === next.villain)) next.villain = list[0]?.villain ?? "";
      }
      return { ...p, [edition]: next };
    });

  useEffect(() => {
    if (!file) {
      setThumb(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setThumb(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  /* the live cover uses what the visitor typed */
  const live: SampleComic = useMemo(() => {
    const name = (v.name ?? "").trim();
    const lead = (edition === "dad" && v.alias?.trim()) || name || base.heroName;
    const picked = STORIES.find((s) => s.villain === v.villain);
    const villain = picked?.cover ?? (v.villain ?? "").replace(/^The /, "");
    const alias =
      edition === "kids" ? (KID_ALIAS[v.power] ?? base.alias) : edition === "dad" ? v.alias?.trim() || base.alias : base.alias;
    return {
      ...base,
      pageImages: undefined,
      heroName: name || base.heroName,
      heroAge: edition === "grandparent" ? v.age?.trim() || undefined : edition === "dad" ? "Dad" : undefined,
      alias,
      title: villain ? `${lead} & ${villain}` : base.title,
      coverArt: edition === "kids" ? { src: EXAMPLE_HERO.hero, alt: EXAMPLE_HERO.heroAlt } : undefined,
    };
  }, [base, edition, v]);

  const price = (plan_: Plan, code: string | null) => (plan_ === "heroCard" ? PRICES.heroCard : priceWithCode(PRICES[plan_], code));
  const chosenNow = price(plan, promo);

  function applyPromo() {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromo(null);
      setPromoMsg("");
      return;
    }
    const p = findPromo(code);
    if (!p) {
      setPromo(null);
      setPromoMsg("That code is not valid. Check the spelling.");
      return;
    }
    setPromo(code);
    setPromoMsg(`${code} added: ${p.note}. Digital and Printed only.`);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!(v.name ?? "").trim()) return setError(`Please type the ${form.nameLabel.toLowerCase()}.`);
    if (form.fields.some((f) => f.kind === "story")) {
      if (!v.hero) return setError("Please pick girl or boy.");
      if (ageOf(v.age) === null) return setError("Please pick the age.");
      if (!storiesFor(v.hero, v.age).some((s) => s.villain === v.villain)) return setError("Please pick a story.");
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Please type a correct email. We send the preview there.");
    if (!file) return setError("Please add one clear photo.");
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setError("The photo must be a JPG, PNG or WEBP picture.");
    if (file.size > MAX_PHOTO_MB * 1024 * 1024) return setError(`That photo is bigger than ${MAX_PHOTO_MB} MB. Please pick a smaller one.`);
    if (!consent) return setError("Please tick the box to say you are the parent or guardian.");

    const fd = new FormData();
    fd.set("edition", edition);
    fd.set("plan", plan);
    fd.set("promo", promo ?? "");
    fd.set("email", email.trim());
    Object.entries(v).forEach(([k, val]) => fd.set(k, val));
    fd.set("message", message.trim().slice(0, MESSAGE_MAX));
    fd.set("messageFrom", messageFrom.trim().slice(0, MESSAGE_FROM_MAX));
    fd.set("photo", file);
    fd.set("website", trap); // hidden spam trap, must stay empty

    setStatus("sending");
    try {
      const res = await fetch("/api/order", { method: "POST", body: fd });
      if (res.ok) {
        const data = (await res.json().catch(() => ({}))) as { id?: string };
        const newId = typeof data.id === "string" ? data.id : "";
        setOrderId(newId);
        setStatus("done");
        // Meta: the free-preview request. Same event ID as the server's copy, so it counts once.
        if (newId) track("Lead", { content_name: plan }, `lead-${newId}`);
        return;
      }
      setStatus("idle");
      if (res.status === 503) setError(`Our order box is not switched on yet. Please email the photo to ${SITE.email} and we will start your preview.`);
      else if (res.status === 413) setError("That photo is too big. Please pick a smaller one.");
      else setError(`Something went wrong. Please try again, or email ${SITE.email}.`);
    } catch {
      setStatus("idle");
      setError(`We could not reach the server. Please try again, or email ${SITE.email}.`);
    }
  }

  const heroName = (v.name ?? "").trim() || "your hero";
  /** Stripe link for the format they picked, with their email, promo code and order id filled in. Printed stays off until it opens. */
  const payHref = useMemo(() => {
    if (plan === "printed" && !FLAGS.printedOnSale) return "";
    const link = PAYMENT_LINKS[plan];
    if (!link) return "";
    const q = new URLSearchParams();
    if (email.trim()) q.set("prefilled_email", email.trim());
    if (promo && plan !== "heroCard") q.set("prefilled_promo_code", promo);
    if (/^[A-Za-z0-9_-]{1,200}$/.test(orderId)) q.set("client_reference_id", orderId);
    const qs = q.toString();
    return qs ? `${link}?${qs}` : link;
  }, [plan, email, promo, orderId]);

  const waitlistHref = useMemo(() => {
    const body = [
      `Please add me to the ${base.edition} waitlist.`,
      "",
      ...form.fields.map((f) => `${f.label}: ${v[f.key] ?? ""}`),
    ].join("\n");
    return `mailto:${SITE.email}?subject=${encodeURIComponent(`${base.edition} edition waitlist`)}&body=${encodeURIComponent(body)}`;
  }, [base.edition, form.fields, v]);

  const tiers: { id: Plan; name: string; blurb: string; soon?: string }[] = [
    { id: "heroCard", name: "Hero Card", blurb: "The cover as a collectible digital card (PNG)." },
    { id: "digital", name: "Digital Comic", blurb: `Full comic as a PDF, in your email within ${PROMISES.comicHours} hours of payment.` },
    {
      id: "printed",
      name: "Printed Comic",
      blurb: "Full-color printed booklet, free US shipping. The PDF is included.",
      soon: FLAGS.printedOnSale ? undefined : `Opens in ${PROMISES.printedShipsFrom}`,
    },
  ];

  return (
    <section id="builder" className="relative scroll-mt-16 border-t-2 border-black bg-slate-900 py-20">
      <div aria-hidden className="halftone-light pointer-events-none absolute inset-0 opacity-30" />
      <div className="relative mx-auto max-w-6xl px-5">
        <div className="text-center">
          <p className="inline-block rotate-1 rounded-md border-2 border-black bg-emerald-300 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-black shadow-[3px_3px_0_#000]">
            Build your hero
          </p>
          <h2 className="comic-font mt-4 text-5xl text-white sm:text-6xl">Make your free cover preview</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-300">No card needed. You pay only if you love the preview.</p>
        </div>

        <div className="mx-auto mt-10 max-w-3xl">
          <EditionTabs value={edition} onChange={onEdition} idPrefix="builder" />
          <div role="group" aria-label="How do you want to write the story?" className="mx-auto mt-4 grid max-w-md grid-cols-2 gap-1.5 rounded-xl border-2 border-black bg-slate-950 p-1.5">
            {(
              [
                ["guided", "AI-Guided", "We write it from your choices"],
                ["write", "Self-Write", "Preview only"],
              ] as [Mode, string, string][]
            ).map(([m, label, sub]) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                className={`rounded-lg px-3 py-2 text-center transition ${mode === m ? "bg-pink-500 text-white shadow-[2px_2px_0_#000]" : "text-slate-300 hover:bg-slate-800"}`}
              >
                <span className="block text-sm font-extrabold">{label}</span>
                <span className="block text-[0.68rem] font-semibold opacity-80">{sub}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          {/* ------------------- form ------------------- */}
          <form onSubmit={submit} noValidate className="rounded-2xl border-[3px] border-black bg-slate-800/90 p-5 shadow-[8px_8px_0_#000] sm:p-7">
            <AnimatePresence mode="wait" initial={false}>
              {mode === "guided" ? (
                <motion.div key={`g-${edition}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
                  <h3 className="comic-font text-3xl tracking-wide text-yellow-300">1. Tell us about the hero</h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {form.fields.map((f, i) => (
                      <div key={f.key} className={f.kind === "text" && i === 0 ? "sm:col-span-2" : f.key === "villain" || f.key === "power" ? "sm:col-span-2" : ""}>
                        <FieldInput f={f} value={v[f.key] ?? ""} values={v} onChange={(val) => setVal(f.key, val)} />
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 rounded-xl border-2 border-dashed border-pink-400/70 bg-pink-500/10 p-4">
                    <p className="text-sm font-extrabold text-pink-200">
                      💌 A message for your child <span className="font-normal text-slate-400">(optional)</span>
                    </p>
                    <p className="mt-1 text-xs text-slate-400">We print it on its own page, right after the cover. Leave it empty and we add a short &quot;You are our hero&quot; note.</p>
                    <div className="mt-3 grid gap-3">
                      <div>
                        <label htmlFor="fld-message" className="mb-1.5 block text-sm font-bold text-slate-200">
                          Your message
                        </label>
                        <textarea
                          id="fld-message"
                          rows={3}
                          maxLength={MESSAGE_MAX}
                          value={message}
                          onChange={(e) => setMessage(e.target.value.replace(/[\r\n]+/g, " ").slice(0, MESSAGE_MAX))}
                          placeholder={`You are our hero, ${(v.name ?? "").trim() || "Leo"}. Keep being brave!`}
                          className={`${inputCls} resize-none`}
                          aria-describedby="fld-message-count"
                        />
                        <p id="fld-message-count" className={`mt-1 text-right text-xs ${message.length >= MESSAGE_MAX ? "text-amber-300" : "text-slate-400"}`}>
                          {message.length} / {MESSAGE_MAX} letters
                        </p>
                      </div>
                      <div>
                        <label htmlFor="fld-message-from" className="mb-1.5 block text-sm font-bold text-slate-200">
                          From
                        </label>
                        <input
                          id="fld-message-from"
                          type="text"
                          maxLength={MESSAGE_FROM_MAX}
                          value={messageFrom}
                          onChange={(e) => setMessageFrom(e.target.value)}
                          placeholder="Mom and Dad"
                          className={inputCls}
                          autoComplete="off"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div key={`w-${edition}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
                  <h3 className="comic-font text-3xl tracking-wide text-yellow-300">Write the speech bubbles</h3>
                  <p className="mt-2 rounded-lg border border-amber-400/60 bg-amber-400/10 px-3 py-2 text-sm text-amber-100">
                    <strong>Preview only.</strong> Self-Write is coming later. Today we write the story for you from your choices, so
                    switch back to AI-Guided to order.
                  </p>
                  <div className="relative mt-4 aspect-[400/330] w-full overflow-hidden rounded-xl border-[3px] border-black">
                    <ComicArt
                      scene={firstPanelScene(base)}
                      palette={base.palette}
                      skin={base.skin}
                      variant={base.variant}
                      style={base.artStyle}
                      alt={`A panel from the ${base.edition} sample comic`}
                      className="absolute inset-0 h-full w-full"
                    />
                    {[
                      { x: 4, y: 5, w: 58 },
                      { x: 40, y: 38, w: 56 },
                      { x: 4, y: 70, w: 58 },
                    ].map((pos, i) => (
                      <div key={i} className="absolute" style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: `${pos.w}%` }}>
                        <label className="sr-only" htmlFor={`bubble-${i}`}>
                          Speech bubble {i + 1}
                        </label>
                        <textarea
                          id={`bubble-${i}`}
                          rows={2}
                          maxLength={70}
                          value={lines[edition][i]}
                          onChange={(e) =>
                            setLines((p) => ({ ...p, [edition]: p[edition].map((t, j) => (j === i ? e.target.value : t)) }))
                          }
                          className="w-full resize-none rounded-2xl border-[2.5px] border-black bg-white px-3 py-2 text-[0.92rem] font-bold leading-snug text-black shadow-[3px_3px_0_#000] focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-300"
                          style={{ fontSize: base.bubbleScale > 1 ? "1.1rem" : undefined }}
                        />
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-slate-400">Tip: short lines read best. Up to 70 characters per bubble.</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ---- format + price ---- */}
            <h3 className="comic-font mt-8 text-3xl tracking-wide text-yellow-300">2. Pick your format</h3>
            <p className="mt-1 text-sm text-slate-400">
              {base.available ? "You choose again after you see the preview. Nothing is charged now." : "Planned prices. This edition is not on sale yet."}
            </p>
            <div role="radiogroup" aria-label="Format" className="mt-4 grid gap-3">
              {tiers.map((t) => {
                const disabled = Boolean(t.soon);
                const active = plan === t.id;
                const now = price(t.id, promo);
                const full = t.id === "heroCard" ? PRICES.heroCard : PRICES[t.id];
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={active && !disabled}
                    aria-disabled={disabled}
                    onClick={() => !disabled && setPlan(t.id)}
                    className={`flex items-center justify-between gap-4 rounded-xl border-[2.5px] px-4 py-3 text-left transition ${
                      disabled
                        ? "cursor-not-allowed border-slate-700 bg-slate-900/60 opacity-70"
                        : active
                          ? "border-black bg-yellow-300 text-black shadow-[4px_4px_0_#000]"
                          : "border-slate-600 bg-slate-900 text-white hover:border-yellow-300"
                    }`}
                  >
                    <span>
                      <span className="block text-base font-extrabold">
                        {t.name}
                        {t.soon && <span className="ml-2 rounded bg-pink-500 px-1.5 py-0.5 align-middle text-[0.65rem] font-extrabold uppercase text-white">{t.soon}</span>}
                      </span>
                      <span className={`mt-0.5 block text-[0.82rem] leading-snug ${active && !disabled ? "text-black/75" : "text-slate-400"}`}>{t.blurb}</span>
                    </span>
                    <span className="flex-none text-right">
                      {now < full && (
                        <span className={`block text-xs line-through ${active && !disabled ? "text-black/60" : "text-slate-500"}`}>{money(full)}</span>
                      )}
                      <span className="comic-font block text-3xl leading-none">{money(now)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-slate-500">Hardcover collector edition: coming later.</p>

            <div className="mt-4 flex flex-wrap items-end gap-2">
              <div className="min-w-[10rem] flex-1">
                <label htmlFor="promo" className="mb-1.5 block text-sm font-bold text-slate-200">
                  Promo code <span className="font-normal text-slate-500">(optional)</span>
                </label>
                <input
                  id="promo"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      applyPromo();
                    }
                  }}
                  className={`${inputCls} uppercase`}
                  placeholder="Enter code"
                  autoComplete="off"
                />
              </div>
              <button
                type="button"
                onClick={applyPromo}
                className="rounded-lg border-2 border-black bg-white px-4 py-2.5 text-sm font-extrabold text-black shadow-[3px_3px_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                Apply
              </button>
            </div>
            {promoMsg && (
              <p className={`mt-2 text-sm ${promo ? "text-emerald-300" : "text-rose-300"}`} role="status">
                {promoMsg}
              </p>
            )}

            {/* ---- send ---- */}
            {base.available ? (
              status === "done" ? (
                <div className="mt-8 rounded-xl border-[3px] border-black bg-emerald-300 p-5 text-black" role="status">
                  <p className="comic-font text-3xl">Got it! Your hero is on the way.</p>
                      <p className="mt-2 font-semibold">
                        We&apos;ll email {heroName === "your hero" ? "your hero" : `${heroName}'s`} free superhero preview to <span className="underline">{email}</span>.
                        It usually comes within an hour, and on busy days it can take up to {PROMISES.previewHours} hours. You can close this page.
                      </p>
                      <p className="mt-2 text-sm">
                        Love the preview? The same email has a button to order the comic. If you do not see it, please look in your spam folder.
                      </p>
                      {payHref && (
                        <div className="mt-5 rounded-lg border-2 border-black bg-white p-4">
                          <p className="font-extrabold">Want to pay now? You can, but you don&apos;t have to.</p>
                          <p className="mt-1 text-sm">
                            {plan === "heroCard" ? "Hero Card" : "Digital Comic"}: {money(chosenNow)}. You pay on Stripe&apos;s secure page, and promo codes go
                            there too. Or wait for your free preview and pay then.
                          </p>
                          <a
                            href={payHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => track("InitiateCheckout", { value: chosenNow, currency: "USD", content_name: plan }, orderId ? `ic-${orderId}` : undefined)}
                            className="comic-font mt-3 inline-block rounded-xl border-2 border-black bg-yellow-300 px-5 py-2.5 text-2xl tracking-wide text-black shadow-[4px_4px_0_#000] transition hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                          >
                            Pay for your comic →
                          </a>
                        </div>
                      )}
                </div>
              ) : (
                <>
                  <h3 className="comic-font mt-8 text-3xl tracking-wide text-yellow-300">3. Where should we send the preview?</h3>
                  <div className="mt-4 grid gap-4">
                    <div>
                      <label htmlFor="email" className="mb-1.5 block text-sm font-bold text-slate-200">
                        Parent&apos;s email
                      </label>
                      <input id="email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="you@example.com" />
                    </div>

                    <div>
                      <span className="mb-1.5 block text-sm font-bold text-slate-200">One clear photo of the child</span>
                      <label
                        htmlFor="photo"
                        className="flex cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed border-slate-500 bg-slate-950 p-4 transition hover:border-yellow-300 focus-within:border-yellow-300"
                      >
                        {thumb ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={thumb} alt="Your chosen photo" className="h-16 w-16 flex-none rounded-lg border-2 border-black object-cover" />
                        ) : (
                          <span aria-hidden className="grid h-16 w-16 flex-none place-items-center rounded-lg border-2 border-black bg-slate-800 text-2xl">
                            +
                          </span>
                        )}
                        <span className="text-sm text-slate-300">
                          <span className="block font-bold text-white">{file ? file.name : "Tap to choose a photo"}</span>
                          <span className="block text-slate-400">Face visible, good light, only one child. JPG, PNG or WEBP, up to {MAX_PHOTO_MB} MB.</span>
                        </span>
                        <input
                          id="photo"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                        />
                      </label>
                      <div className="mt-3 flex gap-3 rounded-xl border-2 border-black bg-emerald-300 p-4 text-black shadow-[4px_4px_0_#000]">
                        <span aria-hidden className="flex-none text-2xl leading-none">🔒</span>
                        <div>
                          <p className="comic-font text-xl tracking-wide">Your photo stays private</p>
                          <p className="mt-1 text-sm font-semibold">{PHOTO_PROMISE}</p>
                        </div>
                      </div>
                      <div className="mt-3 rounded-xl border-2 border-black bg-yellow-300 p-4 text-black shadow-[4px_4px_0_#000]">
                        <p className="comic-font text-xl tracking-wide">Better photo = better hero</p>
                        <ul className="mt-2 grid gap-1.5 text-sm font-semibold">
                          {PHOTO_TIPS.map(([icon, tip]) => (
                            <li key={tip} className="flex gap-2">
                              <span aria-hidden className="flex-none">{icon}</span>
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* spam trap: people never see this, robots fill it */}
                    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                      <label>
                        Website
                        <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
                      </label>
                    </div>

                    <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-300">
                      <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-5 w-5 flex-none accent-yellow-300" />
                      <span>
                        I am the parent or legal guardian, and I am allowed to share this photo. The photo is used only to make this comic. It is deleted as soon as the comic is done, and always within {PROMISES.photoDeleteDays} days.
                      </span>
                    </label>
                  </div>

                  {error && (
                    <p role="alert" className="mt-4 rounded-lg border border-rose-400 bg-rose-500/15 px-3 py-2 text-sm font-semibold text-rose-200">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={status === "sending" || mode === "write"}
                    className="comic-font mt-6 w-full rounded-xl border-2 border-black bg-yellow-300 px-6 py-4 text-3xl tracking-wide text-black shadow-[5px_5px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[7px_7px_0_#000] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {status === "sending" ? "Sending..." : "Send my photo. Free preview!"}
                  </button>
                  {mode === "write" && <p className="mt-2 text-center text-xs text-amber-200">Switch to AI-Guided to send your order. Self-Write is a preview.</p>}
                </>
              )
            ) : (
              <div className="mt-8 rounded-xl border-[3px] border-black bg-pink-500 p-5 text-white">
                <p className="comic-font text-3xl">The {base.edition} edition is coming soon</p>
                <p className="mt-1 text-sm font-semibold">Join the waitlist and we will email you the day it opens. The email below already has your choices in it.</p>
                <a
                  href={waitlistHref}
                  className="comic-font mt-4 inline-block rounded-xl border-2 border-black bg-yellow-300 px-5 py-3 text-2xl tracking-wide text-black shadow-[4px_4px_0_#000]"
                >
                  Join the waitlist
                </a>
              </div>
            )}
          </form>

          {/* ------------------- live preview ------------------- */}
          <aside className="lg:sticky lg:top-24" aria-label="Live preview">
            <p className="mb-3 text-center text-xs font-extrabold uppercase tracking-widest text-slate-400">Live preview</p>
            <div className="relative mx-auto w-full max-w-[300px]">
              <motion.div
                key={`${edition}-${v.power ?? ""}`}
                initial={{ rotate: -2, scale: 0.96 }}
                animate={{ rotate: -1.5, scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 14 }}
                className="overflow-hidden rounded-lg border-[3px] border-black shadow-[8px_8px_0_#000]"
                style={{ aspectRatio: "8.5 / 11" }}
              >
                <ComicPageView comic={live} page={{ kind: "cover" }} index={0} />
              </motion.div>
              {live.coverArt && (
                <>
                  <span className="absolute -left-2 -top-3 z-10 rotate-[-8deg] rounded-md border-2 border-black bg-pink-500 px-2 py-0.5 text-[0.7rem] font-extrabold uppercase tracking-wider text-white shadow-[2px_2px_0_#000]">
                    Example
                  </span>
                  <figure className="absolute -right-4 top-[34%] z-10 w-[26%] rotate-[6deg] rounded-md border-2 border-black bg-white p-1 shadow-[3px_3px_0_#000]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={EXAMPLE_HERO.photo} alt={EXAMPLE_HERO.photoAlt} className="aspect-square w-full rounded-sm object-cover" />
                    <figcaption className="mt-0.5 text-center text-[0.6rem] font-extrabold uppercase leading-none text-black">Photo</figcaption>
                  </figure>
                </>
              )}
            </div>
            {live.coverArt && (
              <p className="mx-auto mt-4 max-w-[320px] text-center text-xs leading-snug text-slate-400">
                Example made from one photo of {EXAMPLE_HERO.name}, an AI-made sample child. Your own child&apos;s hero comes free by email.
              </p>
            )}

            <div className="relative mx-auto mt-6 max-w-[320px] rounded-2xl border-[2.5px] border-black bg-white p-4 text-sm font-bold leading-snug text-black shadow-[4px_4px_0_#000]">
              <span aria-hidden className="absolute -top-2 left-8 h-4 w-4 rotate-45 border-l-[2.5px] border-t-[2.5px] border-black bg-white" />
              {form.teaser(v)}
            </div>

            <div className="mx-auto mt-6 max-w-[320px] rounded-xl border-2 border-slate-600 bg-slate-950 p-4 text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Your price</p>
              <p className="comic-font mt-1 text-5xl text-yellow-300">{money(chosenNow)}</p>
              <p className="mt-1 text-xs text-slate-400">
                {plan === "digital" ? "Digital Comic (PDF)" : plan === "heroCard" ? "Hero Card" : "Printed Comic"}
                {promo && plan !== "heroCard" ? ` with ${promo}` : ""}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
