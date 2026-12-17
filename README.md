# Matha Fancy

Demo website for Matha Fancy, a 1 gram gold jewellery shop in Erode.

Next.js (App Router), Tailwind CSS, Lenis, GSAP, WebGL2.

## Run

```bash
npm install
npm run dev
npm run build && npm start
```

Set `NEXT_PUBLIC_SITE_URL` to the live address before deploying, so shared links show the right preview image.

## Structure (MVC)

- `src/models`: shop details, categories, products, film chapters. Edit content here.
- `src/controllers`: turn models into what pages need, and build the WhatsApp links.
- `src/views`: the interface, grouped by page.
- `src/app`: routes only.
- `src/lib`: scroll, GSAP setup, frame player, WebGL helper.

## Replacing media

Raw files live in `media-src/` (not in git, keep a backup). `node scripts/media.mjs [film] [spin] [hero] [products] [brand]` converts them into `public/`. Product photos are named by product slug. Film and jhumka stills are cached for a week, so put a changed set in a new folder name.

## Before launch

- Replace the generated photos and product names with the real stock.
- Confirm prices, address and the 1 gram gold description with the shop.
- Remove `robots: noindex` in `src/app/layout.tsx`.
