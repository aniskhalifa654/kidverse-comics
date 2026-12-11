# KidVerse Comics website (new homepage)

Plain files. Free to host on Cloudflare Pages. No Vercel, no AWS.

Suggested place on your PC: C:\Users\anisk\Downloads\ComfyUI_windows_portable\KidVerse\website

## What is where
- lib\config.ts            prices, promo codes, promises, Stripe links, on/off switches
- data\sampleComics.ts     the 4 sample comics (only Kids is real, the rest say "coming soon")
- data\builderFields.ts    the questions the builder asks
- components\              the page parts (HeroFlipbook, LikenessMorph, HowItWorksComics, BuilderPreview ...)
- functions\api\order.ts   receives the form: saves the photo + order.json in your private R2 bucket

## Try it on your PC (optional)
1. Install Node 22 from nodejs.org
2. Open a terminal in the website folder, then:  npm install   and then   npm run dev
3. Open http://localhost:3000   (the photo form will say "not switched on" here. That is normal.)

## Publish on Cloudflare Pages (free)
Pages project > Settings > Build:
- Build command:          npm run build
- Build output directory: out
- Variable NODE_VERSION = 22   (the .node-version file also says 22)

Then Settings > Bindings > Add > R2 bucket:
- Variable name: PHOTOS
- Bucket: kidverse-photos
Without this binding the form answers "not switched on" and asks people to email you.
Set the bucket to delete objects after 3 days (that is what the page promises).

## Before you tell anyone the site is live
- /privacy and /terms pages are NOT built yet. Add them, then set legalPagesReady to true in lib\config.ts.
- Printed booklet: keep printedOnSale = false until you hold the test copy.
- Replace the drawn sample art with real comic pages when you have them (public\samples\README.txt).
- Real before/after photos in the slider only with a parent's written permission (public\likeness\README.txt).
