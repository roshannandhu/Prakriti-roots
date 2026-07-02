export type Vector3Tuple = [number, number, number];

export type IngredientId = "amla" | "aloe vera" | "hibiscus" | "tulsi";

export type IngredientConfig = {
  id: IngredientId;
  name: string;
  assetPath: string;
  accent: string;
  benefitLabel: string;
  spawnPosition: Vector3Tuple;
  mergeTarget: Vector3Tuple;
};

export const INGREDIENTS: IngredientConfig[] = [
  {
    id: "amla",
    name: "Amla",
    assetPath: "/assets/ingredients/amla.png",
    accent: "#718C2A",
    benefitLabel: "Root strength and natural shine",
    spawnPosition: [-2.5, 3.65, -0.25],
    mergeTarget: [-0.26, 1.46, 0.15],
  },
  {
    id: "aloe vera",
    name: "Aloe Vera",
    assetPath: "/assets/ingredients/aloe-vera.png",
    accent: "#54A868",
    benefitLabel: "Cooling scalp comfort",
    spawnPosition: [-0.82, 3.9, 0.05],
    mergeTarget: [-0.1, 1.58, 0.05],
  },
  {
    id: "hibiscus",
    name: "Hibiscus",
    assetPath: "/assets/ingredients/hibiscus.png",
    accent: "#C83258",
    benefitLabel: "Softness and rich botanical color",
    spawnPosition: [0.86, 3.72, -0.05],
    mergeTarget: [0.12, 1.5, 0.12],
  },
  {
    id: "tulsi",
    name: "Tulsi",
    assetPath: "/assets/ingredients/tulsi.png",
    accent: "#2E7A48",
    benefitLabel: "Fresh herbal scalp care",
    spawnPosition: [2.45, 3.86, -0.18],
    mergeTarget: [0.28, 1.42, 0.18],
  },
];
