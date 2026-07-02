"use client";

import { Droplets, Leaf } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { INGREDIENTS, type IngredientConfig } from "@/config/ingredients";
import { STORY_SCROLL_ID } from "@/config/timeline";
import { HairOilScene } from "./HairOilScene";
import { LuxuryScrollBackground } from "./LuxuryScrollBackground";
import styles from "./HairOilExperience.module.css";

type HairOilExperienceProps = {
  bottleModelUrl?: string;
  ingredientAssets?: IngredientConfig[];
  presentationMode?: "minimal";
};

function usePrefersReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setReducedMotion(media.matches);

    syncPreference();
    media.addEventListener("change", syncPreference);
    return () => media.removeEventListener("change", syncPreference);
  }, []);

  return reducedMotion;
}

export function HairOilExperience({
  bottleModelUrl,
  ingredientAssets = INGREDIENTS,
  presentationMode = "minimal",
}: HairOilExperienceProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [progress, setProgress] = useState(0);
  const [storyExited, setStoryExited] = useState(false);

  useEffect(() => {
    function updateStoryExit() {
      const story = document.getElementById(STORY_SCROLL_ID);
      if (!story) return;

      setStoryExited(window.scrollY >= story.offsetTop + story.offsetHeight - 8);
    }

    window.addEventListener("scroll", updateStoryExit, { passive: true });
    window.addEventListener("resize", updateStoryExit);

    return () => {
      window.removeEventListener("scroll", updateStoryExit);
      window.removeEventListener("resize", updateStoryExit);
    };
  }, []);

  const handleProgress = useCallback((nextProgress: number) => {
    setProgress(nextProgress);
  }, []);

  return (
    <main className={styles.page} data-presentation={presentationMode}>
      <section
        id={STORY_SCROLL_ID}
        className={styles.story}
        data-reduced-motion={reducedMotion ? "true" : "false"}
        aria-label="A 3D scroll story showing hair oil ingredients blending into the bottle"
      >
        <div className={styles.stickyStage} data-story-exited={storyExited ? "true" : "false"}>
          <LuxuryScrollBackground reducedMotion={reducedMotion} />

          <HairOilScene
            bottleModelUrl={bottleModelUrl}
            ingredientAssets={ingredientAssets}
            reducedMotion={reducedMotion}
            onProgress={handleProgress}
          />

          <header className={styles.topbar}>
            <a className={styles.brand} href="#hair-oil-story" aria-label="Prakrithi Roots home">
              <Leaf aria-hidden="true" size={20} />
              <span>Prakrithi Roots</span>
            </a>
          </header>

          <div className={styles.progressPanel} aria-label={`Blend progress ${Math.round(progress * 100)} percent`}>
            <div className={styles.progressTrack}>
              <span style={{ transform: `scaleX(${Math.max(0.04, progress)})` }} />
            </div>
          </div>

          <div className={styles.finalOverlay} data-visible={progress >= 0.9 || reducedMotion ? "true" : "false"}>
            <p>Brown-golden botanical oil</p>
            <h1>Prakrithi Roots</h1>
            <div className={styles.ctaRow}>
              <a
                className={styles.primaryCta}
                href="mailto:prakrithiroots@gmail.com?subject=Prakrithi%20Roots%20Hair%20Oil"
              >
                <Droplets aria-hidden="true" size={18} />
                Order / Reserve
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="blend-complete" className={styles.finalSection}>
        <div className={styles.finalCopy}>
          <p>Brown-golden botanical oil</p>
          <h2>Prakrithi Roots</h2>
          <p>Reserve the natural hair oil blend after the bottle is sealed.</p>
          <div className={styles.ctaRow}>
            <a className={styles.primaryCta} href="mailto:prakrithiroots@gmail.com?subject=Prakrithi%20Roots%20Hair%20Oil">
              <Droplets aria-hidden="true" size={19} />
              Order / Reserve
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
