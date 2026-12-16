# Studio R — From Ground to Grandeur

Frontend for Studio R, an integrated design-build company. Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4, Three.js / React Three Fiber / Drei, GSAP + ScrollTrigger + SplitText, Lenis, Framer Motion, Lucide.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## What's here

**Theme**: light. Paper/white/sand surfaces, near-black text, a bronze accent (`src/app/globals.css`). Labels are sentence case and cards are used for scannable content.

**Homepage**: header → daylight 3D hero → "What would you like to build?" quick paths → about → service cards → how we work → projects (filterable) → sectors → interactive process stepper → why Studio R → testimonials (hidden until verified ones exist) → FAQ → insights → contact CTA → footer, plus a floating WhatsApp button.

**Preview build**: `STATIC_EXPORT=1 npx next build && python3 tools/preview/make_preview.py` produces `preview/`, a static copy that runs from a sub-folder.

**Routes**: `/about`, `/services`, `/services/[slug]`, `/sectors`, `/sectors/[slug]`, `/projects`, `/projects/[slug]`, `/process`, `/insights`, `/insights/[slug]`, `/careers`, `/contact`, `/start-your-project`, `/privacy-policy`, `/terms`, plus a custom 404.

## The 3D hero (`src/components/three/`)

| File | Role |
| --- | --- |
| `Scene.tsx` | Canvas, lights, locally generated environment, intro clock, post-processing (AO, bloom, vignette on high tier), PerformanceMonitor |
| `HeroBuilding.tsx` | Layer groups, explode animation, landscape, blueprint ground grid |
| `BuildingStructure.tsx` | The original procedural residence: elements described per construction layer, merged per material, with blueprint edge geometry |
| `CameraController.tsx` | Scroll-scripted camera path (Catmull-Rom through architectural keyframes), intro dolly, pointer parallax, portrait framing |
| `ParticleField.tsx` | Construction dust in the light |
| `materials.ts` | Procedural textures and one shader patch shared by all materials: clay → real, ground-up construction front with glowing edge |
| `heroState.ts` | Mutable state shared between GSAP and the render loop, plus the film timings |

The film is time-driven (darkness → blueprint lines draw → building rises from the ground in clay → materials arrive → headline). Scrolling is scroll-driven: orbit → detail → exploded axonometric with discipline legend → reassembly → transition into imagery. Early scrolling fast-forwards the film.

**Device tiers** (`src/hooks/useDeviceTier.ts`):
- **high**: full scene, shadows, post-FX.
- **medium** (phones, tablets, ≤4 cores): simplified geometry, no shadows or post-FX, fewer particles.
- **low** (reduced motion, Save-Data, ≤2 cores, no WebGL): a static image with no canvas and a short hero.

Force a tier for QA with `?tier=high|medium|low`. Rendering pauses when the hero is off-screen.

## Content & honesty rules

- **Projects are sample content.** `src/data/projects.ts` entries carry `sample: true` and are labelled "Sample project" across the site. Replace them with verified work.
- **Imagery is procedural.** Everything in `public/images/` is rendered from `tools/render/render.html` (Three.js in headless Chrome). These are visualisations, not photographs. Replace them with real photography (WebP/AVIF) under the same filenames, or regenerate with `npm run render:images` (needs Python + Playwright + Chrome).
- **Testimonials** render only when `verified: true` (`src/data/content.ts`). With none verified, the section is not rendered.
- **Placeholder contact details** are in `src/data/site.ts` and marked `TODO`: email, phone, WhatsApp, address and social links.
- Legal pages are drafts and need review by legal counsel.
- Copy states that specialist trades are delivered by partners under Studio R coordination. It does not claim every trade is in-house.

## Enquiry form → future backend

`src/lib/enquiry.ts` holds the data model, per-step validation, file rules (PDF/JPG/PNG/WEBP/DWG/ZIP, 10 MB, max 3) and `submitEnquiry()`.

- Set `NEXT_PUBLIC_ENQUIRY_ENDPOINT` to a URL accepting `multipart/form-data`. A 2xx shows the success state; network or server errors show the error state, with answers kept.
- Without it, the form says plainly that nothing was sent, and offers email/WhatsApp with the enquiry prefilled.

Set `NEXT_PUBLIC_SITE_URL` for correct Open Graph URLs.

## Structure

```
src/app/                 routes
src/components/layout/   Header, Footer, PageHero, LegalPage, RouteAware
src/components/home/     homepage sections
src/components/three/    3D hero
src/components/animations/ SmoothScroll (Lenis⇄GSAP ticker), RevealText, RevealImage, Stagger, DrawLines
src/components/ui/       Button, Logo, ProjectCard, ServiceIndex, TiltCard, SectionLabel
src/components/forms/    EnquiryForm, ContactForm, Fields
src/data/  src/hooks/  src/lib/  src/types/
public/images  public/fonts (self-hosted Cormorant Garamond + Manrope, SIL OFL)
tools/render/            procedural image renderer
```

## Notes

- Lenis runs on the GSAP ticker, and ScrollTrigger updates on Lenis scroll. Both are disabled under `prefers-reduced-motion`, where all reveal text is shown immediately.
- With `cacheComponents` on, pathname-dependent chrome (`RouteAware`) sits inside `<Suspense>` and dynamic routes have `loading.tsx`.
- The ESLint React Compiler `immutability` rule is turned off only for `src/components/three/**`, because R3F mutates uniforms in `useFrame` by design.
