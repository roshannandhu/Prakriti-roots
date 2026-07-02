# Bottle Model

Place the production bottle model here as `bottle.glb`.

Recommended export settings:

- GLB format with Draco or Meshopt compression.
- PBR materials with baked or optimized textures.
- Keep texture files at 2K or below unless the label needs close-up inspection.
- If possible, separate meshes into `body`, `cap`, `label`, and `oil` so the cap can be animated independently.

After adding the file, update `src/app/page.tsx`:

```tsx
return <HairOilExperience bottleModelUrl="/models/bottle.glb" ingredientAssets={INGREDIENTS} />;
```
