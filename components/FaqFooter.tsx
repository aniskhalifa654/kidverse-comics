import { FLAGS, PHOTO_PROMISE, PRICES, PROMISES, SITE, money } from "@/lib/config";
import { GIFT_PAGES } from "@/lib/seo";

export const FAQ: { q: string; a: string }[] = [
  {
    q: "Do I pay before I see anything?",
    a: "No. You send one photo and we email you the cover with your child as the hero, free. You pay only if you like it, on Stripe's secure page. We never see your card.",
  },
  {
    q: "What happens to my child's photo?",
    a: `${PHOTO_PROMISE} We use it only to make your comic, never for anything else, and never share it.`,
  },
  {
    q: "What is inside the comic?",
    a: "It is a 7-page comic: the cover with your child's name, a page with your own message (or a short \"You are our hero\" note), 3 full comic pages with 12 panels, The End page, and a Hero Zone puzzle page made for your child's age.",
  },
  {
    q: "What ages is it for?",
    a: "Ages 3 to 16. You pick the age on the form, and you see stories written for that age: gentle and simple for little ones, bigger adventures for older kids.",
  },
  {
    q: "How fast is it?",
    a: `The free cover preview comes by email within ${PROMISES.previewHours} hours of your order. After you pay, the full comic arrives as a PDF within ${PROMISES.comicHours} hours.`,
  },
  {
    q: "What if the face does not look right?",
    a: "Then don't pay. Your first look is the free preview, so you know before you spend anything. Email us and we will try again. If the finished comic is not what the preview showed, email us within 14 days and we will fix it or refund you.",
  },
  {
    q: "Can I print it?",
    a: `Yes. The PDF is letter size (8.5 x 11 inches), so you can print it at home or at a print shop. Printed booklets from us (${money(PRICES.printed)}, free US shipping) open in ${PROMISES.printedShipsFrom}.`,
  },
  {
    q: "Can I order for brothers and sisters?",
    a: "Yes. Send one order for each child, with one photo of that child. Each child gets their own story and their own hero.",
  },
  {
    q: "I didn't get the email. What now?",
    a: `Please look in your spam or promotions folder. Still nothing after ${PROMISES.previewHours} hours? Email ${SITE.email} and we will sort it out.`,
  },
];

export default function FaqFooter() {
  return (
    <>
      <section id="faq" className="bg-slate-950 py-20">
        <div className="mx-auto max-w-3xl px-5">
          <h2 className="comic-font text-center text-5xl text-white sm:text-6xl">Questions parents ask</h2>
          <div className="mt-10 space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="group rounded-xl border-2 border-black bg-slate-800 p-4 shadow-[4px_4px_0_#000] open:bg-slate-700">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-extrabold text-white">
                  {f.q}
                  <span aria-hidden className="grid h-7 w-7 flex-none place-items-center rounded-full border-2 border-black bg-yellow-300 text-lg font-black text-black transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 leading-relaxed text-slate-300">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t-2 border-black bg-black py-10 text-center text-sm text-slate-400">
        <p className="comic-font text-3xl tracking-wide text-yellow-300">KidVerse Comics</p>
        <p className="mt-2">
          Questions? Email{" "}
          <a className="font-bold text-white underline" href={`mailto:${SITE.email}`}>
            {SITE.email}
          </a>
        </p>
        <p className="mt-2">Photos are deleted within {PROMISES.photoDeleteDays} days. Secure payments by Stripe.</p>
        <p className="mt-1">For parents and guardians. Comics for kids ages 3 to 16.</p>
        <nav aria-label="Gift ideas" className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1">
          {GIFT_PAGES.map((p) => (
            <a key={p.path} className="underline" href={p.path}>
              {p.label}
            </a>
          ))}
        </nav>
        {FLAGS.legalPagesReady && (
          <p className="mt-3 space-x-4">
            <a className="underline" href="/privacy/">
              Privacy
            </a>
            <a className="underline" href="/terms/">
              Terms
            </a>
            <a className="underline" href="/review/">
              Leave a review
            </a>
          </p>
        )}
      </footer>
    </>
  );
}
