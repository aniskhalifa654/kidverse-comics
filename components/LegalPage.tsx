import type { ReactNode } from "react";
import { SITE } from "@/lib/config";

export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-14">
      <div className="mx-auto max-w-3xl">
        <a href="/" className="text-sm font-bold text-yellow-300 underline">
          &larr; Back to KidVerse Comics
        </a>
        <h1 className="comic-font mt-6 text-5xl text-white sm:text-6xl">{title}</h1>
        <p className="mt-2 text-sm text-slate-400">Last updated: {updated}</p>
        <div className="mt-8 space-y-4 leading-relaxed text-slate-300 [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-white [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-6 [&_a]:font-bold [&_a]:text-white [&_a]:underline">
          {children}
        </div>
        <p className="mt-12 text-sm text-slate-400">
          Questions? Email <a className="font-bold text-white underline" href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </p>
      </div>
    </main>
  );
}
