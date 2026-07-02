import { HairOilExperience } from "@/components/HairOilExperience";
import { INGREDIENTS } from "@/config/ingredients";

export default function Home() {
  // Add /public/models/bottle.glb, then pass bottleModelUrl="/models/bottle.glb" to use the real model.
  return <HairOilExperience ingredientAssets={INGREDIENTS} />;
}
