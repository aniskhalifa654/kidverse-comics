import { FLAGS, PHOTO_PROMISE, PRICES, PROMISES, SITE, money } from "@/lib/config";

const FAQ: { q: string; a: string }[] = [
  {
    q: "What happens to my child's photo?",
    a: `${PHOTO_PROMISE} We use it only to make your comic, never for anything else, and never share it.`,
  },
  {
    q: "Do I pay before I see anything?",
    a: "No. The cover preview is free. You pay only if you like it, and you pay on a secure Stripe page. We never see your card.",
  },
  {
    q: "How fast is it?",
    a: `The free cover preview comes within ${PROMISES.previewHours} hours of your order. After you pay, the full comic arrives as a PDF by email within ${PROMISES.comicHours} hours.`,
  },
  {
    q: "Can I get a printed book?",
    a: FLAGS.printedOnSale
      ? `Yes. The printed booklet (${money(PRICES.printed)}, free shipping) ships to ${PROMISES.printedShipsTo} only. Want it sooner? Pick express (${money(PRICES.expressShipping)}, FedEx, not to a PO Box) on the payment page. The PDF comes to your email right away, and the book is printed and posted by our print partner. With free shipping it arrives ${PROMISES.printedArrives}; express usually comes a few days sooner. We email you the delivery estimate and the tracking link.`
      : `Printed booklets (${money(PRICES.printed)}, free shipping) open in ${PROMISES.printedShipsFrom} and ship to ${PROMISES.printedShipsTo} only. The PDF comes with it.`,
  },
  {
    q: "What if the face does not look right?",
    a: "Tell us. We will try again, or refund you. Your first look is the free preview, so you will know before you pay.",
  },
  {
    q: "Are the Dad, Teacher and Grandparent editions real?",
    a: "They are samples for now. Only the Kids edition is on sale today. Join a waitlist from the builder and we will email you when one opens.",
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
        <p className="mt-2">Photos are deleted within {PROMISES.photoDeleteDays} days. Made with care for brave kids.</p>
        {FLAGS.legalPagesReady && (
          <p className="mt-3 space-x-4">
            <a className="underline" href="/privacy/">
              Privacy
            </a>
            <a className="underline" href="/terms/">
              Terms
            </a>
          </p>
        )}
      </footer>
    </>
  );
}
