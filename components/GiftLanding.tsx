import { PHOTO_PROMISE, PRICES, PROMISES, SITE, money } from "@/lib/config";
import { GIFT_PAGES, PRODUCT_LD, faqLd, jsonLd } from "@/lib/seo";

export type GiftLandingProps = {
  path: string;
  eyebrow: string;
  title: string;
  intro: string[];
  whyTitle: string;
  why: string[];
  faq: { q: string; a: string }[];
};

const INSIDE = [
  "A cover with your child's name and their hero",
  "A page with your own message to them",
  "3 full comic pages (12 panels), with a story written for their age",
  "The End page, starring your child",
  "A Hero Zone puzzle page made for their age",
];

const STEPS = [
  { t: "Send one photo", d: "Fill in a short form with your child's first name, age and one clear photo. No card needed." },
  { t: "Get the free cover", d: `We email you the cover with your child as the hero within ${PROMISES.previewHours} hours.` },
  { t: "Pay only if you love it", d: `Full comic ${money(PRICES.digital)}. The PDF arrives by email within ${PROMISES.comicHours} hours of payment.` },
];

const cta =
  "comic-font inline-block rounded-xl border-2 border-black bg-yellow-300 px-7 py-4 text-2xl tracking-wide text-black shadow-[5px_5px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[7px_7px_0_#000]";

/** A plain, fast gift page. It sells only the real Kids comic and sends every button to the free preview form. */
export default function GiftLanding({ path, eyebrow, title, intro, whyTitle, why, faq }: GiftLandingProps) {
  const others = GIFT_PAGES.filter((p) => p.path !== path);
  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE.name, item: `${SITE.url}/` },
      { "@type": "ListItem", position: 2, name: title, item: `${SITE.url}${path}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(PRODUCT_LD, faqLd(faq), breadcrumb) }} />
      <header className="border-b-2 border-black bg-slate-950">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3">
          <a href="/" className="comic-font text-2xl tracking-wide text-yellow-300 sm:text-3xl">
            KidVerse<span className="text-white"> Comics</span>
          </a>
          <a
            href="/#builder"
            className="rounded-lg border-2 border-black bg-yellow-300 px-4 py-2 text-sm font-extrabold text-black shadow-[3px_3px_0_#000]"
          >
            Free preview
          </a>
        </div>
      </header>

      <main className="bg-slate-950 text-slate-300">
        <section className="mx-auto grid max-w-5xl items-center gap-10 px-5 py-12 md:grid-cols-[1.2fr_1fr] md:py-16">
          <div>
            <p className="inline-block -rotate-1 rounded-md border-2 border-black bg-pink-500 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-white shadow-[3px_3px_0_#000]">
              {eyebrow}
            </p>
            <h1 className="comic-font mt-5 text-5xl leading-[1.02] text-white sm:text-6xl">{title}</h1>
            {intro.map((p) => (
              <p key={p} className="mt-5 text-lg leading-relaxed">
                {p}
              </p>
            ))}
            <div className="mt-8">
              <a href="/#builder" className={cta}>
                Get my free cover preview
              </a>
              <p className="mt-3 text-sm text-slate-400">No card needed to start. Pay only if you love the cover.</p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-3" aria-label="One photo becomes a comic hero (AI-made sample child Oliver)">
            <figure className="w-[45%] -rotate-3 rounded-lg border-2 border-black bg-white p-1 shadow-[4px_4px_0_#000]">
              <img src="/samples/oliver/photo.webp" alt="Photo of Oliver, an AI-made sample child, age 5" width={520} height={520} className="aspect-[4/5] w-full rounded object-cover" />
              <figcaption className="mt-1 text-center text-[0.7rem] font-extrabold uppercase text-black">The photo</figcaption>
            </figure>
            <span aria-hidden className="comic-font text-4xl text-yellow-300">→</span>
            <figure className="w-[45%] rotate-3 rounded-lg border-2 border-black bg-white p-1 shadow-[4px_4px_0_#000]">
              <img src="/preview/oliver-hero.webp" alt="Oliver drawn as a comic book superhero from that one photo" width={620} height={797} className="aspect-[4/5] w-full rounded object-cover object-top" />
              <figcaption className="mt-1 text-center text-[0.7rem] font-extrabold uppercase text-black">The hero</figcaption>
            </figure>
          </div>
        </section>
        <p className="-mt-6 pb-6 text-center text-xs text-slate-500">Oliver and Ethan are AI-made sample children, not real customers.</p>

        <section className="border-y-2 border-black bg-slate-900 py-14">
          <div className="mx-auto grid max-w-5xl gap-10 px-5 md:grid-cols-2">
            <div>
              <h2 className="comic-font text-4xl text-white">{whyTitle}</h2>
              <ul className="mt-5 space-y-3">
                {why.map((w) => (
                  <li key={w} className="flex gap-2 leading-relaxed">
                    <span aria-hidden className="text-yellow-300">★</span>
                    {w}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="comic-font text-4xl text-white">What is inside the comic</h2>
              <ul className="mt-5 space-y-2">
                {INSIDE.map((w) => (
                  <li key={w} className="flex gap-2">
                    <span aria-hidden className="text-emerald-400">✓</span>
                    {w}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-slate-400">
                7 pages, letter size (8.5 x 11 inches), so you can print it at home or at a print shop. Full comic {money(PRICES.digital)} as a PDF.
                A Hero Card picture on its own is {money(PRICES.heroCard)}.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-5 py-14">
          <h2 className="comic-font text-center text-4xl text-white sm:text-5xl">Real sample books</h2>
          <div className="mt-8 grid gap-8 sm:grid-cols-2">
            <figure>
              <img src="/samples/oliver/cover.webp" alt="Cover of the sample comic Nova Star and the Stolen Dreams, starring Oliver, age 5" width={820} height={1062} loading="lazy" className="w-full rounded-lg border-2 border-black bg-white shadow-[4px_4px_0_#000]" />
              <figcaption className="mt-3 text-sm leading-relaxed">
                <strong className="text-white">Nova Star and the Stolen Dreams</strong> (ages 3 to 5). A short, gentle adventure for little ones, with
                Oliver as the hero from the cover to the last page.
              </figcaption>
            </figure>
            <figure>
              <img src="/samples/ethan/cover.webp" alt="Cover of the sample comic Cyber Kid and the Moon Meltdown, starring Ethan, age 12" width={1100} height={1424} loading="lazy" className="w-full rounded-lg border-2 border-black bg-white shadow-[4px_4px_0_#000]" />
              <figcaption className="mt-3 text-sm leading-relaxed">
                <strong className="text-white">Cyber Kid and the Moon Meltdown</strong> (ages 9 to 12). The moon is cracking apart and Ethan has ten
                minutes to stop it. In the end the villain needs saving too.
              </figcaption>
            </figure>
          </div>
          <p className="mt-6 text-center">
            <a href="/#samples" className="font-extrabold text-white underline decoration-yellow-300 decoration-2 underline-offset-4">
              See every page of the sample books
            </a>
          </p>
        </section>

        <section className="border-y-2 border-black bg-slate-900 py-14">
          <div className="mx-auto max-w-5xl px-5">
            <h2 className="comic-font text-center text-4xl text-white sm:text-5xl">How it works</h2>
            <ol className="mt-8 grid gap-6 sm:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.t} className="rounded-xl border-2 border-black bg-slate-800 p-5 shadow-[4px_4px_0_#000]">
                  <p className="comic-font text-3xl text-yellow-300">{i + 1}.</p>
                  <h3 className="mt-1 text-lg font-extrabold text-white">{s.t}</h3>
                  <p className="mt-2 leading-relaxed">{s.d}</p>
                </li>
              ))}
            </ol>
            <p className="mx-auto mt-8 max-w-3xl text-center text-sm text-slate-400">{PHOTO_PROMISE}</p>
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-5 py-14">
          <h2 className="comic-font text-center text-4xl text-white sm:text-5xl">Questions</h2>
          <div className="mt-8 space-y-5">
            {faq.map((f) => (
              <div key={f.q}>
                <h3 className="text-lg font-extrabold text-white">{f.q}</h3>
                <p className="mt-1 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <a href="/#builder" className={cta}>
              Make one starring your child →
            </a>
          </div>
          <nav aria-label="More gift ideas" className="mt-10 text-center text-sm">
            <p className="font-extrabold text-white">More ideas</p>
            <p className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-2">
              {others.map((p) => (
                <a key={p.path} className="underline decoration-yellow-300 decoration-2 underline-offset-4" href={p.path}>
                  {p.label}
                </a>
              ))}
              <a className="underline decoration-yellow-300 decoration-2 underline-offset-4" href="/#samples">
                See the sample books
              </a>
            </p>
          </nav>
        </section>
      </main>

      <footer className="border-t-2 border-black bg-black py-10 text-center text-sm text-slate-400">
        <p className="comic-font text-3xl tracking-wide text-yellow-300">KidVerse Comics</p>
        <p className="mt-2">
          Questions? Email{" "}
          <a className="font-bold text-white underline" href={`mailto:${SITE.email}`}>
            {SITE.email}
          </a>
        </p>
        <p className="mt-3 space-x-4">
          <a className="underline" href="/">
            Home
          </a>
          {others.map((p) => (
            <a key={p.path} className="underline" href={p.path}>
              {p.label}
            </a>
          ))}
          <a className="underline" href="/privacy/">
            Privacy
          </a>
          <a className="underline" href="/terms/">
            Terms
          </a>
        </p>
      </footer>
    </>
  );
}
