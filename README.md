# SWARG — Cinematic Editorial Redesign

A React + Vite luxury-residences website prototype with GSAP ScrollTrigger and Lenis smooth scrolling.

## Included

- React application and responsive editorial layout
- GSAP + ScrollTrigger scroll reveals and parallax
- Lenis smooth scrolling integration
- Responsive mobile navigation and keyboard Escape handling
- Reduced-motion support
- Frontend-only enquiry form validation (not connected to email or a database)
- Optimized WebP images in `public/images`

## Requirements

- Node.js 20.19+ or 22.12+ recommended
- npm

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

Vite's default preview address is `http://localhost:4173/`.

## Important notes

- This ZIP contains the current React + Vite Phase 1 redesign. It does **not** implement the later plain-HTML/inline-JavaScript animation specification yet.
- The enquiry form currently validates in the browser only. It does not send, email, or persist submissions.
- The living-section interior photo is loaded from Unsplash; an internet connection is needed for that remote image and Google Fonts.
- Keep your previous project backup until you have installed dependencies, built, and tested this package locally.
