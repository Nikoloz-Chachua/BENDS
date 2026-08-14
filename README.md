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

Next.js App Router renders the V3 experience as a neutral studio cover followed by three semantic, data-driven project worlds. Project metadata and live URLs live in `data/projects.ts`; local native project photography is delivered through `next/image`. Capture assets remain available for provenance and future case studies, but the hero and project narrative never render them.

The continuous one-bend rule is the sole literal BENDS motif. Client JavaScript is limited to navigation and the honest local project-brief dialog. There are no pinned scenes, WebGL, parallax, scroll choreography, ambient loops, browser-window compositions, or hover-preview media. Mobile is an authored composition and all content is complete with reduced motion enabled.

Set `NEXT_PUBLIC_SITE_URL` for canonical production metadata. Contact intentionally remains unlinked until `CONTACT_URL` is configured.
