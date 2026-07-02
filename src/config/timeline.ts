export type VisualPhaseKey =
  | "hero-rotate"
  | "recede"
  | "cap-open"
  | "ingredient-drop"
  | "liquid-blend"
  | "oil-pour"
  | "seal";

export type VisualPhase = {
  key: VisualPhaseKey;
  start: number;
  end: number;
};

export const VISUAL_PHASES: VisualPhase[] = [
  { key: "hero-rotate", start: 0, end: 18 },
  { key: "recede", start: 18, end: 32 },
  { key: "cap-open", start: 32, end: 44 },
  { key: "ingredient-drop", start: 44, end: 62 },
  { key: "liquid-blend", start: 62, end: 74 },
  { key: "oil-pour", start: 74, end: 88 },
  { key: "seal", start: 88, end: 100 },
];

export const STORY_SCROLL_ID = "hair-oil-story";

export const CAMERA_START = {
  x: 0,
  y: 0.24,
  z: 6.05,
};

export const CAMERA_FOCUS = {
  x: 0,
  y: 0.16,
  z: 6.85,
};

export function getVisualPhaseByProgress(progress: number): VisualPhase {
  const percent = Math.max(0, Math.min(100, progress * 100));
  return (
    VISUAL_PHASES.find((phase) => percent >= phase.start && percent <= phase.end) ??
    VISUAL_PHASES[VISUAL_PHASES.length - 1]
  );
}
