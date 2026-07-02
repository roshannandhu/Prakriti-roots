# Prakrithi Roots Hair Oil 3D Page

An immersive Next.js product page for the Prakrithi Roots natural hair oil bottle. The page uses React Three Fiber, Three.js, and GSAP ScrollTrigger to choreograph a scroll-linked story:

1. Bottle appears and self-rotates subtly.
2. Bottle settles so the label is readable.
3. Cap unscrews, lifts, and tilts open.
4. Amla, aloe vera, hibiscus, and tulsi enter from the top.
5. Ingredients merge into brown-golden oil.
6. Oil flows into the bottle mouth as an external liquid stream.
7. Cap closes and the final CTA appears.

## Commands

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
npm run verify:visual
```

`npm run verify:visual` expects a dev server to be running. By default it checks `http://localhost:3001`; override with:

```bash
$env:VERIFY_URL="http://localhost:3000"; npm run verify:visual
```

Screenshots are saved to `../work/hair-oil-verification`.

## Asset Swap

The page currently uses a procedural 3D Prakrithi Roots bottle fallback with cropped reference labels from `public/assets/bottle`. To use a production GLB later:

- Put a compressed bottle model at `public/models/bottle.glb`.
- In `src/app/page.tsx`, pass `bottleModelUrl="/models/bottle.glb"` to `HairOilExperience`.
- Transparent ingredient images live at:
  - `public/assets/ingredients/amla.png`
  - `public/assets/ingredients/aloe-vera.png`
  - `public/assets/ingredients/hibiscus.png`
  - `public/assets/ingredients/tulsi.png`
- Tune ingredient names, colors, spawn positions, and merge points in `src/config/ingredients.ts`.

Use WebP or PNG with transparent backgrounds for ingredient assets. Use a GLB/GLTF bottle with separate meshes for body/cap if you want the real cap to animate independently; otherwise the procedural cap remains the animated cap.

## Key Files

- `src/components/HairOilExperience.tsx` controls page UI, copy, progress, CTA behavior, and reduced-motion state.
- `src/components/HairOilScene.tsx` controls the 3D scene, bottle, cap, oil, pipe, camera, and GSAP scroll timeline.
- `src/config/ingredients.ts` is the data-driven ingredient interface.
- `src/config/timeline.ts` contains the story phases and camera anchors.
- `scripts/verify-visual.cjs` runs viewport, scroll, screenshot, canvas, overflow, and reduced-motion checks.
