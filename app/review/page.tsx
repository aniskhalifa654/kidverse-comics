import type { Metadata } from "next";
import ReviewForm from "@/components/ReviewForm";
import { SITE } from "@/lib/config";

export const metadata: Metadata = { title: "Leave a review | KidVerse Comics", robots: { index: false } };

export default function ReviewPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-12 sm:py-16">
      <div className="mx-auto max-w-2xl">
        <a href="/" className="comic-font text-2xl tracking-wide text-yellow-300">
          KidVerse<span className="text-white"> Comics</span>
        </a>
        <h1 className="comic-font mt-6 text-5xl text-white sm:text-6xl">How did we do?</h1>
        <p className="mt-3 text-slate-300">
          Tell other parents what you and your child thought of the comic. Honest reviews help, good or bad. We read every one before it goes
          on our homepage.
        </p>
        <div className="mt-8">
          <ReviewForm />
        </div>
        <p className="mt-6 text-center text-sm text-slate-400">
          Something wrong with your comic? Email{" "}
          <a className="font-bold text-white underline" href={`mailto:${SITE.email}`}>
            {SITE.email}
          </a>{" "}
          and we fix it.
        </p>
      </div>
    </main>
  );
}
