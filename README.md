# The Nest Bali

Next.js (App Router) one-page site for The Nest, Buwit, Tabanan - The Nest's content and brand
built on the Maison Auren design (GSAP + ScrollTrigger animations, Lenis smooth scroll).

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy on Vercel

1. In Vercel choose **Add New → Project** and import this repository.
2. Leave **Root Directory** as `./`.
3. Keep the detected defaults (Framework: Next.js) and click **Deploy**.
4. Optional: add an environment variable `LEADS_WEBHOOK_URL` (Project → Settings →
   Environment Variables) pointing at your form handler – Google Apps Script,
   Formspree, Make, Zapier… Every waitlist / brochure request is POSTed there.
   Without it, leads only appear in the Vercel function logs.

## Structure

- `components/NestSite.tsx` – the whole page and all animations: hero image that grows to full
  screen, word-by-word intro, pinned horizontal villa gallery, amenity list with floating
  hover images, expanding feature image, marquee, counters, "View" cursor, magnetic buttons,
  villa detail modal (gallery, specs, price) and waitlist / brochure modal
- `lib/villas.ts` – villa data (names, prices, sizes, galleries, descriptions)
- `app/globals.css` – all styles; colours are the `:root` variables at the top
- `app/layout.tsx` – page title, description and fonts (Gilda Display + Inter Tight)
- `app/api/leads/route.ts` – receives form submissions and forwards them
- `public/img` – images, video and logos
