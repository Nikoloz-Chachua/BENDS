# BENDS

Production portfolio for BENDS, a digital design and development studio in Tbilisi.

## Commands

```bash
npm run dev
npm run lint
npm test
npm run build
npm run test:e2e
```

## Architecture

Next.js App Router renders the complete semantic experience without client JavaScript. Project content and live URLs live in `data/projects.ts`; that structure can later back `/work/[slug]`. GSAP progressively adds native-scroll choreography. A single dynamically loaded Three.js canvas supplies the desktop bend transition and disposes its resources on unmount. Mobile, low-width, and reduced-motion users receive authored CSS perspective/static fallbacks with all links and content intact.

Set `NEXT_PUBLIC_SITE_URL` for canonical production metadata. Contact intentionally remains unlinked until `CONTACT_URL` is configured.
