"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { REVIEW_LIMITS } from "@/lib/reviews";

/** The form a parent fills after getting their comic. It goes to Anis first; he chooses to show it. */
export default function ReviewForm() {
  const [stars, setStars] = useState(0);
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [place, setPlace] = useState("");
  const [age, setAge] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [trap, setTrap] = useState("");
  const [order, setOrder] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const o = new URLSearchParams(window.location.search).get("o") ?? "";
    if (/^\d{14}-[a-f0-9]{8}$/.test(o)) setOrder(o);
  }, []);

  async function send(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    const problem = !stars
      ? "Please pick 1 to 5 stars."
      : text.trim().length < REVIEW_LIMITS.minText
        ? "Please write a sentence or two about the comic."
        : !name.trim()
          ? "Please type the first name to show."
          : !/^\S+@\S+\.\S+$/.test(email.trim())
            ? "Please type the email you ordered with."
            : !consent
              ? "Please tick the box so we may show your review."
              : "";
    if (problem) {
      setState("error");
      setMsg(problem);
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ stars, text, name, place, age, email: email.trim(), order, consent, website: trap }),
      });
      if (res.ok) {
        setState("done");
        return;
      }
      setState("error");
      setMsg(
        res.status === 400
          ? "Please check the boxes above and try again."
          : res.status === 503
            ? "Sorry, reviews can't be sent from this page right now. Please email your review to hello@kidversecomics.com."
            : "Something went wrong. Please try again in a moment.",
      );
    } catch {
      setState("error");
      setMsg("We could not reach the server. Please try again.");
    }
  }

  if (state === "done") {
    return (
      <div className="rounded-2xl border-[3px] border-black bg-emerald-300 p-6 text-center text-black shadow-[6px_6px_0_#000]" role="status">
        <p className="comic-font text-4xl">Thank you!</p>
        <p className="mt-2 font-semibold">We got your review. It will show on our homepage soon. It means a lot to a small shop like ours.</p>
        <a href="/" className="mt-5 inline-block rounded-xl border-2 border-black bg-yellow-300 px-5 py-3 font-extrabold shadow-[4px_4px_0_#000]">
          Back to home
        </a>
      </div>
    );
  }

  const field = "mt-1 w-full rounded-lg border-2 border-slate-600 bg-slate-950 px-3 py-2.5 text-white placeholder:text-slate-500 focus:border-yellow-300 focus:outline-none";
  const label = "block text-sm font-extrabold text-white";

  return (
    <form onSubmit={send} noValidate className="grid gap-5 rounded-2xl border-[3px] border-black bg-slate-900 p-5 shadow-[6px_6px_0_#000] sm:p-7">
      <fieldset>
        <legend className={label}>How many stars?</legend>
        <div className="mt-1 flex gap-1" role="radiogroup" aria-label="Stars">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={stars === n}
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              onClick={() => setStars(n)}
              className={`text-4xl leading-none transition ${n <= stars ? "text-amber-400" : "text-slate-600 hover:text-slate-400"}`}
            >
              ★
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="rv-text" className={label}>
          Your review
        </label>
        <textarea
          id="rv-text"
          rows={5}
          maxLength={REVIEW_LIMITS.text}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What did your child think? How did the comic look?"
          className={field}
        />
        <p className="mt-1 text-xs text-slate-400">Please don&apos;t write your child&apos;s last name or where they go to school.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="rv-name" className={label}>
            Your first name (shown)
          </label>
          <input id="rv-name" maxLength={REVIEW_LIMITS.name} value={name} onChange={(e) => setName(e.target.value)} className={field} autoComplete="given-name" />
        </div>
        <div>
          <label htmlFor="rv-place" className={label}>
            Town or state <span className="font-semibold text-slate-400">(optional, shown)</span>
          </label>
          <input id="rv-place" maxLength={REVIEW_LIMITS.place} value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Boston, MA" className={field} />
        </div>
        <div>
          <label htmlFor="rv-age" className={label}>
            Child&apos;s age <span className="font-semibold text-slate-400">(optional, shown)</span>
          </label>
          <select id="rv-age" value={age} onChange={(e) => setAge(e.target.value)} className={field}>
            <option value="">Skip</option>
            {Array.from({ length: 14 }, (_, i) => String(i + 3)).map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="rv-email" className={label}>
            Email you ordered with <span className="font-semibold text-slate-400">(never shown)</span>
          </label>
          <input id="rv-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} autoComplete="email" />
        </div>
      </div>

      <div className="hidden" aria-hidden>
        <label htmlFor="rv-website">Website</label>
        <input id="rv-website" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
      </div>

      <label className="flex gap-3 text-sm text-slate-300">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-5 w-5 flex-none accent-yellow-300" />
        <span>KidVerse Comics may show my review, first name, town and my child&apos;s age on kidversecomics.com. I can ask to remove it any time.</span>
      </label>

      {msg && (
        <p className="rounded-lg border-2 border-black bg-pink-300 px-3 py-2 text-sm font-bold text-black" role="alert">
          {msg}
        </p>
      )}

      <button
        type="submit"
        disabled={state === "sending"}
        className="comic-font rounded-xl border-2 border-black bg-yellow-300 px-6 py-3 text-2xl tracking-wide text-black shadow-[4px_4px_0_#000] transition active:translate-x-[3px] active:translate-y-[3px] active:shadow-none disabled:opacity-60"
      >
        {state === "sending" ? "Sending..." : "Send my review"}
      </button>
    </form>
  );
}
