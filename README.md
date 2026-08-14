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

Next.js App Router renders the full editorial experience from semantic, data-driven project chapters. Project content and live URLs live in `data/projects.ts`; that structure can later back `/work/[slug]`. Local imagery is delivered through `next/image`. Client JavaScript is limited to navigation, the project-brief dialog, a bounded cover crop response, and a small IntersectionObserver reveal utility. There are no pinned scroll scenes, WebGL, animation libraries, smooth scrolling, or continuous JavaScript animation loops. Mobile is an authored composition, and reduced-motion users receive complete static content.

Set `NEXT_PUBLIC_SITE_URL` for canonical production metadata. Contact intentionally remains unlinked until `CONTACT_URL` is configured.
