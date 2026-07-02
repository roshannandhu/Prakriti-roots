# Bottle Images

Use this folder for bottle reference images, label artwork, or texture files.

Recommended files:

- `label.webp` for a production bottle label texture.
- `bottle-reference.png` for the original bottle image.
- `cap-texture.webp` if the cap needs a custom material.

The procedural fallback generates its label in code. For a production brand asset, replace that generated texture in `src/components/HairOilScene.tsx` with a real texture loaded from this folder.
