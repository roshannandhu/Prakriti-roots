"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type CSSProperties, useEffect, useMemo, useRef } from "react";
import { STORY_SCROLL_ID } from "@/config/timeline";
import styles from "./LuxuryScrollBackground.module.css";

type LuxuryScrollBackgroundProps = {
  reducedMotion?: boolean;
};

const particles = Array.from({ length: 16 }, (_, index) => ({
  x: (index * 29 + 11) % 100,
  y: (index * 47 + 17) % 100,
  size: 1 + (index % 4) * 0.45,
  delay: -(index % 11) * 0.7,
  duration: 11 + (index % 7) * 1.3,
}));

gsap.registerPlugin(ScrollTrigger);

export function LuxuryScrollBackground({ reducedMotion = false }: LuxuryScrollBackgroundProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const meshRef = useRef<HTMLDivElement>(null);
  const auroraRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const chromaRef = useRef<HTMLDivElement>(null);
  const particleRef = useRef<HTMLDivElement>(null);
  const pointerFrameRef = useRef<number | null>(null);
  const pointerPositionRef = useRef({ x: 50, y: 42 });

  const particleNodes = useMemo(
    () =>
      particles.map((particle, index) => (
        <span
          key={`${particle.x}-${particle.y}-${index}`}
          style={
            {
              "--particle-x": `${particle.x}%`,
              "--particle-y": `${particle.y}%`,
              "--particle-size": `${particle.size}px`,
              "--particle-delay": `${particle.delay}s`,
              "--particle-duration": `${particle.duration}s`,
            } as CSSProperties
          }
        />
      )),
    [],
  );

  useEffect(() => {
    const root = rootRef.current;
    const mesh = meshRef.current;
    const aurora = auroraRef.current;
    const beam = beamRef.current;
    const chroma = chromaRef.current;
    const particleLayer = particleRef.current;
    if (!root || !mesh || !aurora || !beam || !chroma || !particleLayer) return undefined;

    if (reducedMotion) {
      gsap.set(root, {
        "--lux-bg-a": "#0b0b0b",
        "--lux-bg-b": "#12382d",
        "--lux-bg-c": "#050505",
        "--lux-accent": "#f8d27a",
        "--lux-secondary": "#ff6b35",
        "--lux-veil": "0.38",
        "--lux-aurora": "0.24",
        "--lux-vignette": "0.76",
      });
      return undefined;
    }

    const timeline = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: `#${STORY_SCROLL_ID}`,
        start: "top top",
        end: "bottom bottom",
        scrub: 1.1,
        invalidateOnRefresh: true,
      },
    });

    timeline
      .set(root, {
        "--lux-bg-a": "#090909",
        "--lux-bg-b": "#111111",
        "--lux-bg-c": "#050505",
        "--lux-accent": "#f8d27a",
        "--lux-secondary": "#0e3b2d",
        "--lux-veil": "0.3",
        "--lux-aurora": "0.22",
        "--lux-vignette": "0.82",
      })
      .to(
        root,
        {
          "--lux-bg-a": "#0e3b2d",
          "--lux-bg-b": "#071a14",
          "--lux-bg-c": "#020706",
          "--lux-accent": "#48b782",
          "--lux-secondary": "#f8d27a",
          "--lux-veil": "0.42",
          "--lux-aurora": "0.34",
          duration: 24,
        },
        18,
      )
      .to(
        root,
        {
          "--lux-bg-a": "#134e5e",
          "--lux-bg-b": "#082632",
          "--lux-bg-c": "#02070c",
          "--lux-accent": "#6ed0dd",
          "--lux-secondary": "#0e3b2d",
          "--lux-veil": "0.4",
          "--lux-aurora": "0.28",
          duration: 18,
        },
        42,
      )
      .to(
        root,
        {
          "--lux-bg-a": "#3f2b96",
          "--lux-bg-b": "#171035",
          "--lux-bg-c": "#05040b",
          "--lux-accent": "#bba7ff",
          "--lux-secondary": "#134e5e",
          "--lux-veil": "0.36",
          "--lux-aurora": "0.3",
          duration: 16,
        },
        58,
      )
      .to(
        root,
        {
          "--lux-bg-a": "#ff6b35",
          "--lux-bg-b": "#57200e",
          "--lux-bg-c": "#0b0402",
          "--lux-accent": "#f8d27a",
          "--lux-secondary": "#3f2b96",
          "--lux-veil": "0.34",
          "--lux-aurora": "0.26",
          duration: 14,
        },
        72,
      )
      .to(
        root,
        {
          "--lux-bg-a": "#f8d27a",
          "--lux-bg-b": "#2a1e08",
          "--lux-bg-c": "#050505",
          "--lux-accent": "#fff2bd",
          "--lux-secondary": "#ff6b35",
          "--lux-veil": "0.46",
          "--lux-aurora": "0.2",
          "--lux-vignette": "0.9",
          duration: 14,
        },
        86,
      )
      .to(mesh, { xPercent: -7, yPercent: 5, rotate: 2.5, scale: 1.08, duration: 100 }, 0)
      .to(aurora, { xPercent: 8, yPercent: -7, rotate: -4, scale: 1.12, duration: 100 }, 0)
      .to(beam, { xPercent: -3, rotate: 9, scale: 1.06, duration: 100 }, 0)
      .to(chroma, { xPercent: 5, yPercent: 4, rotate: -3, duration: 100 }, 0)
      .to(particleLayer, { yPercent: -10, xPercent: 3, duration: 100 }, 0);

    return () => {
      timeline.scrollTrigger?.kill();
      timeline.kill();
    };
  }, [reducedMotion]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return undefined;

    const applyPointerPosition = () => {
      const position = pointerPositionRef.current;
      root.style.setProperty("--mouse-x", `${position.x}%`);
      root.style.setProperty("--mouse-y", `${position.y}%`);
      pointerFrameRef.current = null;
    };

    const handlePointerMove = (event: PointerEvent) => {
      pointerPositionRef.current = {
        x: (event.clientX / window.innerWidth) * 100,
        y: (event.clientY / window.innerHeight) * 100,
      };
      if (pointerFrameRef.current === null) {
        pointerFrameRef.current = window.requestAnimationFrame(applyPointerPosition);
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      if (pointerFrameRef.current !== null) window.cancelAnimationFrame(pointerFrameRef.current);
    };
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className={styles.luxuryBackground} aria-hidden="true">
      <div ref={meshRef} className={styles.meshGradient} />
      <div ref={auroraRef} className={styles.aurora} />
      <div ref={chromaRef} className={styles.chromaClouds}>
        <span />
        <span />
        <span />
      </div>
      <div ref={beamRef} className={styles.lightBeams}>
        <span />
        <span />
        <span />
      </div>
      <div ref={particleRef} className={styles.particles}>
        {particleNodes}
      </div>
      <div className={styles.noise} />
      <div className={styles.mouseSpotlight} />
      <div className={styles.productHalo} />
      <div className={styles.vignette} />
    </div>
  );
}
