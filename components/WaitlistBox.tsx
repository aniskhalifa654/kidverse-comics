"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { EDITION_ORDER, SAMPLE_COMICS } from "@/data/sampleComics";
import type { EditionId } from "@/data/sampleComics";

/** "Tell me when it's ready" for the editions that are coming soon. Saves the email privately; nothing is sent now. */
export default function WaitlistBox({ idPrefix }: { idPrefix: string }) {
  const soon = EDITION_ORDER.filter((id) => !SAMPLE_COMICS[id].available);
  const [edition, setEdition] = useState<EditionId>(soon[0] ?? "dad");
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  if (!soon.length) return null;
  const name = SAMPLE_COMICS[edition]?.edition ?? "it";

  async function send(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setState("error");
      setMsg("Please type a correct email.");
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email.trim(), edition, website: trap }),
      });
      if (res.ok) {
        setState("done");
        return;
      }
      setState("error");
      setMsg(res.status === 400 ? "Please check your email and try again." : "Something went wrong. Please try again in a moment.");
    } catch {
      setState("error");
      setMsg("We could not reach the server. Please try again.");
    }
  }

  if (state === "done") {
    return (
      <p className="mt-2 rounded-xl border-2 border-black bg-emerald-300 px-3 py-2 text-sm font-bold text-black" role="status">
        Thanks! We&apos;ll email you when {name} is ready.
      </p>
    );
  }

  return (
    <form onSubmit={send} noValidate className="mt-2 rounded-xl border-2 border-dashed border-slate-600 bg-slate-900/80 p-3">
      <p className="text-sm font-extrabold text-white">Want {soon.length > 1 ? "one of the coming-soon books" : name}? Tell me when it&apos;s ready</p>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        {soon.length > 1 && (
          <>
            <label htmlFor={`${idPrefix}-wl-ed`} className="sr-only">
              Which book
            </label>
            <select
              id={`${idPrefix}-wl-ed`}
              value={edition}
              onChange={(e) => setEdition(e.target.value as EditionId)}
              className="rounded-lg border-2 border-slate-600 bg-slate-950 px-2 py-2 text-sm font-bold text-white"
            >
              {soon.map((id) => (
                <option key={id} value={id}>
                  {SAMPLE_COMICS[id].edition}
                </option>
              ))}
            </select>
          </>
        )}
        <label htmlFor={`${idPrefix}-wl-email`} className="sr-only">
          Your email
        </label>
        <input
          id={`${idPrefix}-wl-email`}
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="min-w-0 flex-1 rounded-lg border-2 border-slate-600 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500"
        />
        <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={(e) => setTrap(e.target.value)} className="hidden" />
        <button
          type="submit"
          disabled={state === "sending"}
          className="rounded-lg border-2 border-black bg-yellow-300 px-3 py-2 text-sm font-extrabold text-black shadow-[3px_3px_0_#000] disabled:opacity-60"
        >
          {state === "sending" ? "Saving…" : "Tell me"}
        </button>
      </div>
      {msg && (
        <p className="mt-1.5 text-xs font-bold text-rose-300" role="alert">
          {msg}
        </p>
      )}
      <p className="mt-1.5 text-xs text-slate-400">We use your email only to tell you when it launches. Nothing else, no spam.</p>
    </form>
  );
}
