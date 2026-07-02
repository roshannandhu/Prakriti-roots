"use client";

import { ContactShadows, Environment, useGLTF, useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type MutableRefObject,
  type RefObject,
} from "react";
import * as THREE from "three";
import { type GLTF } from "three-stdlib";
import { INGREDIENTS, type IngredientConfig } from "@/config/ingredients";
import { CAMERA_FOCUS, CAMERA_START, STORY_SCROLL_ID } from "@/config/timeline";
import styles from "./HairOilScene.module.css";

type HairOilSceneProps = {
  bottleModelUrl?: string;
  ingredientAssets?: IngredientConfig[];
  reducedMotion?: boolean;
  onProgress?: (progress: number) => void;
};

type BottleRefs = {
  bottleRig: THREE.Group;
  bottleBody: THREE.Group;
  cap: THREE.Group;
  oilOrb: THREE.Mesh;
  blendGroup: THREE.Group;
  fill: THREE.Mesh;
  pipeMaterial: THREE.MeshPhysicalMaterial;
  oilMaterial: THREE.MeshBasicMaterial;
  orbMaterial: THREE.MeshPhysicalMaterial;
  blendMaterial: THREE.MeshBasicMaterial;
  fillMaterial: THREE.MeshPhysicalMaterial;
  glowMaterial: THREE.MeshBasicMaterial;
  mouth: THREE.Group;
  mouthMaterial: THREE.MeshPhysicalMaterial;
  mouthLipMaterial: THREE.MeshStandardMaterial;
  ingredientRefs: THREE.Group[];
};

gsap.registerPlugin(ScrollTrigger);

export function HairOilScene({
  bottleModelUrl,
  ingredientAssets = INGREDIENTS,
  reducedMotion = false,
  onProgress,
}: HairOilSceneProps) {
  return (
    <div className={styles.sceneShell}>
      <Canvas
        aria-label="Animated hair oil bottle with cap, herbs, pouring oil, and final sealed bottle"
        className={styles.canvas}
        camera={{ position: [CAMERA_START.x, CAMERA_START.y, CAMERA_START.z], fov: 43, near: 0.1, far: 80 }}
        dpr={[1, 1.8]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
        shadows
      >
        <Suspense fallback={null}>
          <SceneContent
            bottleModelUrl={bottleModelUrl}
            ingredientAssets={ingredientAssets}
            reducedMotion={reducedMotion}
            onProgress={onProgress}
          />
        </Suspense>
      </Canvas>
      <p className={styles.screenReaderOnly}>
        A natural hair oil bottle opens, receives amla, aloe vera, hibiscus, and tulsi, fills with golden oil, and
        closes again.
      </p>
    </div>
  );
}

function SceneContent({
  bottleModelUrl,
  ingredientAssets,
  reducedMotion,
  onProgress,
}: {
  bottleModelUrl?: string;
  ingredientAssets: IngredientConfig[];
  reducedMotion: boolean;
  onProgress?: (progress: number) => void;
}) {
  const { camera, viewport } = useThree();
  const bottleRigRef = useRef<THREE.Group>(null);
  const bottleBodyRef = useRef<THREE.Group>(null);
  const capRef = useRef<THREE.Group>(null);
  const oilOrbRef = useRef<THREE.Mesh>(null);
  const blendGroupRef = useRef<THREE.Group>(null);
  const fillRef = useRef<THREE.Mesh>(null);
  const pipeMaterialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const oilMaterialRef = useRef<THREE.MeshBasicMaterial>(null);
  const orbMaterialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const blendMaterialRef = useRef<THREE.MeshBasicMaterial>(null);
  const fillMaterialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const glowMaterialRef = useRef<THREE.MeshBasicMaterial>(null);
  const mouthRef = useRef<THREE.Group>(null);
  const mouthMaterialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const mouthLipMaterialRef = useRef<THREE.MeshStandardMaterial>(null);
  const ingredientRefs = useRef<THREE.Group[]>([]);

  const getSceneRefs = useCallback((): BottleRefs | null => {
    if (
      !bottleRigRef.current ||
      !bottleBodyRef.current ||
      !capRef.current ||
      !oilOrbRef.current ||
      !blendGroupRef.current ||
      !fillRef.current ||
      !pipeMaterialRef.current ||
      !oilMaterialRef.current ||
      !orbMaterialRef.current ||
      !blendMaterialRef.current ||
      !fillMaterialRef.current ||
      !glowMaterialRef.current ||
      !mouthRef.current ||
      !mouthMaterialRef.current ||
      !mouthLipMaterialRef.current ||
      ingredientRefs.current.length < ingredientAssets.length
    ) {
      return null;
    }

    return {
      bottleRig: bottleRigRef.current,
      bottleBody: bottleBodyRef.current,
      cap: capRef.current,
      oilOrb: oilOrbRef.current,
      blendGroup: blendGroupRef.current,
      fill: fillRef.current,
      pipeMaterial: pipeMaterialRef.current,
      oilMaterial: oilMaterialRef.current,
      orbMaterial: orbMaterialRef.current,
      blendMaterial: blendMaterialRef.current,
      fillMaterial: fillMaterialRef.current,
      glowMaterial: glowMaterialRef.current,
      mouth: mouthRef.current,
      mouthMaterial: mouthMaterialRef.current,
      mouthLipMaterial: mouthLipMaterialRef.current,
      ingredientRefs: ingredientRefs.current,
    };
  }, [ingredientAssets.length]);

  useEffect(() => {
    const sceneRefs = getSceneRefs();
    if (!sceneRefs) return undefined;

    camera.position.set(CAMERA_START.x, CAMERA_START.y, CAMERA_START.z);
    applyInitialState(sceneRefs, ingredientAssets);

    if (reducedMotion) {
      applyReducedMotionState(sceneRefs, camera, ingredientAssets);
      onProgress?.(1);
      return undefined;
    }

    const timeline = buildScrollTimeline(sceneRefs, camera, ingredientAssets, onProgress);
    return () => {
      timeline.scrollTrigger?.kill();
      timeline.kill();
    };
  }, [camera, getSceneRefs, ingredientAssets, onProgress, reducedMotion]);

  useFrame((state) => {
    const sceneRefs = getSceneRefs();
    if (!sceneRefs) return;
    camera.lookAt(0, 0.16, 0);

    if (!reducedMotion) {
      sceneRefs.oilOrb.rotation.y = 0;
      sceneRefs.oilOrb.rotation.z = Math.sin(state.clock.elapsedTime * 0.8) * 0.035;
      sceneRefs.blendGroup.rotation.z = Math.sin(state.clock.elapsedTime * 2.1) * 0.14;
      sceneRefs.blendGroup.rotation.y = Math.sin(state.clock.elapsedTime * 1.2) * 0.12;
      sceneRefs.ingredientRefs.forEach((ingredient, index) => {
        ingredient.rotation.y = Math.sin(state.clock.elapsedTime * 0.35 + index) * 0.035;
        ingredient.rotation.z = Math.sin(state.clock.elapsedTime * 1.4 + index) * 0.08;
      });
    }
  });

  const isCompactViewport = viewport.width < 5;
  const sceneScale = isCompactViewport ? 0.78 : viewport.width < 8 ? 1 : 1.12;
  const scenePosition: [number, number, number] = isCompactViewport ? [0, -0.42, 0] : [0, -0.08, 0];

  return (
    <>
      <fog attach="fog" args={["#fbf5e8", 8.4, 17]} />
      <ambientLight intensity={0.68} />
      <hemisphereLight color="#fff5df" groundColor="#102a20" intensity={0.44} />
      <directionalLight position={[-3.6, 5.6, 4.2]} intensity={2.05} castShadow shadow-mapSize={[1024, 1024]} />
      <spotLight position={[3.2, 5.2, 3.8]} angle={0.46} penumbra={0.7} intensity={3.1} castShadow />
      <pointLight position={[-2.9, 1.9, 2.4]} intensity={1.25} color="#c79535" />
      <pointLight position={[2.5, 1.15, -2.6]} intensity={0.68} color="#e9d6ad" />
      <Environment preset="studio" environmentIntensity={1.05} />

      <group scale={sceneScale} position={scenePosition}>
        <group ref={bottleRigRef}>
          <group ref={bottleBodyRef}>
            {bottleModelUrl ? (
              <>
                <ExternalBottleModel url={bottleModelUrl} />
                <BottleMouth
                  groupRef={mouthRef}
                  materialRef={mouthMaterialRef}
                  lipMaterialRef={mouthLipMaterialRef}
                />
              </>
            ) : (
              <ProceduralBottle
                mouthRef={mouthRef}
                mouthMaterialRef={mouthMaterialRef}
                mouthLipMaterialRef={mouthLipMaterialRef}
              />
            )}
            <BottleFill refObject={fillRef} materialRef={fillMaterialRef} />
            <BottleGlow materialRef={glowMaterialRef} />
          </group>
          <BottleCap refObject={capRef} />
        </group>

        <IngredientCluster ingredientAssets={ingredientAssets} refs={ingredientRefs} />
        <BlendOilMerge groupRef={blendGroupRef} materialRef={blendMaterialRef} />
        <OilOrb meshRef={oilOrbRef} materialRef={orbMaterialRef} />
        <PourPipe pipeMaterialRef={pipeMaterialRef} oilMaterialRef={oilMaterialRef} />
      </group>

      <ContactShadows position={[0, -1.72, 0]} opacity={0.28} scale={6.5} blur={2.8} far={4} />
    </>
  );
}

function applyInitialState(refs: BottleRefs, ingredientAssets: IngredientConfig[]) {
  refs.bottleRig.position.set(0, 0.02, 0);
  refs.bottleRig.rotation.set(0, 0, 0);
  refs.bottleRig.scale.setScalar(1.03);
  refs.bottleBody.position.set(0, 0, 0);
  refs.cap.position.set(0, 1.62, 0);
  refs.cap.rotation.set(0, 0, 0);
  refs.oilOrb.position.set(0, 1.62, 0.08);
  refs.oilOrb.scale.set(0.001, 0.001, 0.001);
  refs.blendGroup.position.set(0, 1.42, 0.44);
  refs.blendGroup.scale.setScalar(0.001);
  refs.fill.scale.set(1, 0.06, 1);
  refs.fill.position.set(0, -1.12, 0.52);
  refs.mouth.scale.setScalar(0.001);
  refs.pipeMaterial.opacity = 0;
  refs.oilMaterial.opacity = 0;
  refs.orbMaterial.opacity = 0;
  refs.blendMaterial.opacity = 0;
  refs.fillMaterial.opacity = 0;
  refs.glowMaterial.opacity = 0.08;
  refs.mouthMaterial.opacity = 0;
  refs.mouthLipMaterial.opacity = 0;

  refs.ingredientRefs.forEach((ingredient, index) => {
    const source = ingredientAssets[index];
    if (!source) return;
    ingredient.position.set(source.spawnPosition[0], source.spawnPosition[1], source.spawnPosition[2]);
    ingredient.scale.setScalar(0.001);
  });
}

function applyReducedMotionState(refs: BottleRefs, camera: THREE.Camera, ingredientAssets: IngredientConfig[]) {
  refs.bottleRig.position.set(0, 0.02, 0);
  refs.bottleRig.rotation.set(0, 0, 0);
  refs.bottleRig.scale.setScalar(0.98);
  refs.cap.position.set(0, 1.62, 0);
  refs.cap.rotation.set(0, Math.PI * 2, 0);
  refs.oilOrb.position.set(0, 1.62, 0.08);
  refs.oilOrb.scale.set(0.001, 0.001, 0.001);
  refs.blendGroup.position.set(0, 1.42, 0.44);
  refs.blendGroup.scale.setScalar(0.001);
  refs.fill.scale.set(1, 0.5, 1);
  refs.fill.position.set(0, -0.78, 0.52);
  refs.mouth.scale.setScalar(0.001);
  refs.pipeMaterial.opacity = 0;
  refs.oilMaterial.opacity = 0;
  refs.orbMaterial.opacity = 0;
  refs.blendMaterial.opacity = 0;
  refs.fillMaterial.opacity = 0.22;
  refs.glowMaterial.opacity = 0.2;
  refs.mouthMaterial.opacity = 0;
  refs.mouthLipMaterial.opacity = 0;
  camera.position.set(CAMERA_START.x, CAMERA_START.y, CAMERA_START.z);

  refs.ingredientRefs.forEach((ingredient, index) => {
    const source = ingredientAssets[index];
    if (!source) return;
    ingredient.position.set(source.spawnPosition[0], source.spawnPosition[1], source.spawnPosition[2]);
    ingredient.scale.setScalar(0.001);
  });
}

function buildScrollTimeline(
  refs: BottleRefs,
  camera: THREE.Camera,
  ingredientAssets: IngredientConfig[],
  onProgress?: (progress: number) => void,
) {
  const timeline = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: `#${STORY_SCROLL_ID}`,
      start: "top top",
      end: "bottom bottom",
      scrub: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => onProgress?.(self.progress),
    },
  });

  timeline
    .to(refs.bottleRig.rotation, { y: 0.28, duration: 18 }, 0)
    .to(refs.bottleRig.scale, { x: 1.07, y: 1.07, z: 1.07, duration: 18 }, 0)
    .to(refs.glowMaterial, { opacity: 0.13, duration: 18 }, 0)
    .to(refs.bottleRig.rotation, { y: Math.PI / 2, duration: 5 }, 18)
    .to(refs.bottleRig.rotation, { y: Math.PI, duration: 4 }, 23)
    .to(refs.bottleRig.rotation, { y: Math.PI, duration: 2 }, 27)
    .to(refs.bottleRig.rotation, { y: Math.PI * 2, duration: 3 }, 29)
    .to(refs.bottleRig.scale, { x: 0.68, y: 0.68, z: 0.68, duration: 14 }, 18)
    .to(refs.bottleRig.position, { y: -0.08, z: -0.28, duration: 14 }, 18)
    .to(camera.position, { x: CAMERA_FOCUS.x, y: CAMERA_FOCUS.y, z: CAMERA_FOCUS.z, duration: 14 }, 18)
    .to(refs.glowMaterial, { opacity: 0.09, duration: 14 }, 18)
    .to(refs.mouth.scale, { x: 1, y: 1, z: 1, duration: 5 }, 34)
    .to(refs.mouthMaterial, { opacity: 0.72, duration: 6 }, 34)
    .to(refs.mouthLipMaterial, { opacity: 1, duration: 6 }, 34)
    .to(refs.cap.rotation, { x: -0.16, y: Math.PI * 1.85, z: 0.48, duration: 12 }, 32)
    .to(refs.cap.position, { x: 0.76, y: 1.42, z: 0.34, duration: 12 }, 32);

  refs.ingredientRefs.forEach((ingredient, index) => {
    const source = ingredientAssets[index];
    if (!source) return;
    const laneX = [-1.5, -0.54, 0.56, 1.48][index] ?? source.spawnPosition[0] * 0.5;
    const laneY = [1.92, 2.1, 2.08, 1.9][index] ?? 1.98;
    timeline
      .to(ingredient.scale, { x: 1.32, y: 1.32, z: 1.32, duration: 5 }, 44 + index * 1.1)
      .to(
        ingredient.position,
        {
          x: laneX,
          y: laneY,
          z: 0.58 + index * 0.03,
          duration: 10,
        },
        44 + index * 1.1,
      )
      .to(
        ingredient.position,
        {
          x: source.mergeTarget[0] * 0.28,
          y: 1.64 + (index % 2) * 0.05,
          z: 0.44 + index * 0.01,
          duration: 7,
        },
        55 + index * 0.22,
      )
      .to(ingredient.scale, { x: 0.78, y: 0.78, z: 0.78, duration: 6 }, 56 + index * 0.22)
      .to(
        ingredient.position,
        {
          x: 0,
          y: 1.42,
          z: 0.44,
          duration: 7,
        },
        61,
      )
      .to(ingredient.scale, { x: 0.28, y: 0.28, z: 0.28, duration: 6 }, 62)
      .to(ingredient.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 5 }, 68);
  });

  timeline
    .to(refs.orbMaterial, { opacity: 0, duration: 1 }, 57)
    .to(refs.oilOrb.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 1 }, 57)
    .to(refs.blendMaterial, { opacity: 0.9, duration: 5 }, 60)
    .to(refs.blendGroup.scale, { x: 1.12, y: 1.12, z: 1.12, duration: 5 }, 60)
    .to(refs.blendGroup.position, { y: 1.42, z: 0.44, duration: 6 }, 60)
    .to(refs.blendGroup.scale, { x: 0.52, y: 0.52, z: 0.52, duration: 6 }, 66)
    .to(refs.blendGroup.position, { y: 1.26, z: 0.44, duration: 7 }, 66)
    .to(refs.blendMaterial, { opacity: 0, duration: 6 }, 69)
    .to(refs.blendGroup.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 6 }, 69)
    .to(refs.pipeMaterial, { opacity: 0.18, duration: 4 }, 66)
    .to(refs.oilMaterial, { opacity: 0.92, duration: 3 }, 66)
    .to(refs.fillMaterial, { opacity: 0.32, duration: 8 }, 72)
    .to(refs.fill.scale, { y: 0.66, duration: 14 }, 72)
    .to(refs.fill.position, { y: -0.72, z: 0.52, duration: 14 }, 72)
    .to(refs.oilMaterial, { opacity: 0, duration: 6 }, 86)
    .to(refs.pipeMaterial, { opacity: 0, duration: 6 }, 86)
    .to(refs.mouth.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 8 }, 88)
    .to(refs.mouthMaterial, { opacity: 0, duration: 6 }, 88)
    .to(refs.mouthLipMaterial, { opacity: 0, duration: 6 }, 88)
    .to(refs.cap.rotation, { x: 0, y: Math.PI * 2, z: 0, duration: 12 }, 88)
    .to(refs.cap.position, { x: 0, y: 1.62, z: 0, duration: 12 }, 88)
    .to(refs.bottleRig.rotation, { y: Math.PI * 2, duration: 12 }, 88)
    .to(refs.bottleRig.position, { y: 0.02, z: 0, duration: 12 }, 88)
    .to(refs.bottleRig.scale, { x: 0.98, y: 0.98, z: 0.98, duration: 12 }, 88)
    .to(camera.position, { x: CAMERA_START.x, y: CAMERA_START.y, z: CAMERA_START.z, duration: 12 }, 88)
    .to(refs.glowMaterial, { opacity: 0.2, duration: 12 }, 88);

  return timeline;
}

function ExternalBottleModel({ url }: { url: string }) {
  const gltf = useGLTF(url) as GLTF;
  return <primitive object={gltf.scene} scale={1.35} position={[0, -0.04, 0]} />;
}

function ProceduralBottle({
  mouthRef,
  mouthMaterialRef,
  mouthLipMaterialRef,
}: {
  mouthRef: RefObject<THREE.Group | null>;
  mouthMaterialRef: RefObject<THREE.MeshPhysicalMaterial | null>;
  mouthLipMaterialRef: RefObject<THREE.MeshStandardMaterial | null>;
}) {
  const { frontLabelTexture, benefitsLabelTexture, backLabelTexture } = useBottleSurfaceTextures();

  return (
    <group>
      <BottleShell />
      <BottleWrap />
      <CurvedLabelPanel
        texture={frontLabelTexture}
        centerAngle={0}
        radius={0.529}
        arc={1.72}
        height={2.02}
        y={-0.47}
        renderOrder={42}
      />
      <CurvedLabelPanel
        texture={benefitsLabelTexture}
        centerAngle={-Math.PI / 2}
        radius={0.527}
        arc={0.98}
        height={1.98}
        y={-0.45}
        renderOrder={41}
      />
      <CurvedLabelPanel
        texture={backLabelTexture}
        centerAngle={Math.PI}
        radius={0.527}
        arc={0.98}
        height={1.98}
        y={-0.45}
        renderOrder={41}
      />
      <BottleNeck />
      <BottleMouth groupRef={mouthRef} materialRef={mouthMaterialRef} lipMaterialRef={mouthLipMaterialRef} />
    </group>
  );
}

function BottleShell() {
  const profile = useMemo(
    () => [
      new THREE.Vector2(0.04, -1.6),
      new THREE.Vector2(0.38, -1.58),
      new THREE.Vector2(0.48, -1.5),
      new THREE.Vector2(0.51, -1.36),
      new THREE.Vector2(0.51, 0.58),
      new THREE.Vector2(0.49, 0.72),
      new THREE.Vector2(0.43, 0.88),
      new THREE.Vector2(0.32, 1.02),
      new THREE.Vector2(0.24, 1.12),
      new THREE.Vector2(0.22, 1.3),
    ],
    [],
  );

  return (
    <mesh castShadow receiveShadow>
      <latheGeometry args={[profile, 128]} />
      <meshPhysicalMaterial
        color="#070908"
        roughness={0.34}
        metalness={0.18}
        clearcoat={0.88}
        clearcoatRoughness={0.2}
      />
    </mesh>
  );
}

function BottleWrap() {
  return (
    <group>
      <mesh position={[0, -0.44, 0]} renderOrder={35}>
        <cylinderGeometry args={[0.517, 0.517, 2.08, 128, 1, true]} />
        <meshPhysicalMaterial
          color="#031812"
          roughness={0.48}
          metalness={0.04}
          clearcoat={0.55}
          clearcoatRoughness={0.3}
        />
      </mesh>
      <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={38}>
        <torusGeometry args={[0.516, 0.006, 10, 128]} />
        <meshStandardMaterial color="#e5dcc5" roughness={0.32} metalness={0.24} />
      </mesh>
      <mesh position={[0, -1.48, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={38}>
        <torusGeometry args={[0.51, 0.006, 10, 128]} />
        <meshStandardMaterial color="#e5dcc5" roughness={0.32} metalness={0.24} />
      </mesh>
    </group>
  );
}

function CurvedLabelPanel({
  texture,
  centerAngle,
  radius,
  arc,
  height,
  y,
  renderOrder,
}: {
  texture: THREE.Texture;
  centerAngle: number;
  radius: number;
  arc: number;
  height: number;
  y: number;
  renderOrder: number;
}) {
  const geometry = useMemo(() => createCurvedPanelGeometry(radius, height, arc, 56, 24), [arc, height, radius]);

  return (
    <mesh geometry={geometry} position={[0, y, 0]} rotation={[0, centerAngle, 0]} renderOrder={renderOrder}>
      <meshBasicMaterial
        map={texture}
        transparent
        alphaTest={0.035}
        toneMapped={false}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function BottleNeck() {
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 1.16, 0]}>
        <cylinderGeometry args={[0.235, 0.255, 0.34, 96]} />
        <meshPhysicalMaterial color="#070908" roughness={0.24} metalness={0.2} clearcoat={0.95} />
      </mesh>
      <mesh position={[0, 1.3, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={39}>
        <torusGeometry args={[0.244, 0.017, 14, 96]} />
        <meshStandardMaterial color="#080808" roughness={0.18} metalness={0.32} />
      </mesh>
      <mesh position={[0, 1.02, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={39}>
        <torusGeometry args={[0.262, 0.015, 14, 96]} />
        <meshStandardMaterial color="#111110" roughness={0.22} metalness={0.24} />
      </mesh>
    </group>
  );
}

function createCurvedPanelGeometry(
  radius: number,
  height: number,
  arc: number,
  widthSegments: number,
  heightSegments: number,
) {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let yIndex = 0; yIndex <= heightSegments; yIndex += 1) {
    const v = yIndex / heightSegments;
    const y = (v - 0.5) * height;

    for (let xIndex = 0; xIndex <= widthSegments; xIndex += 1) {
      const u = xIndex / widthSegments;
      const theta = (u - 0.5) * arc;
      const sin = Math.sin(theta);
      const cos = Math.cos(theta);

      positions.push(sin * radius, y, cos * radius);
      normals.push(sin, 0, cos);
      uvs.push(u, v);
    }
  }

  for (let yIndex = 0; yIndex < heightSegments; yIndex += 1) {
    for (let xIndex = 0; xIndex < widthSegments; xIndex += 1) {
      const row = widthSegments + 1;
      const a = yIndex * row + xIndex;
      const b = a + row;
      const c = b + 1;
      const d = a + 1;

      indices.push(a, b, d, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeBoundingSphere();

  return geometry;
}

function BottleMouth({
  groupRef,
  materialRef,
  lipMaterialRef,
}: {
  groupRef: RefObject<THREE.Group | null>;
  materialRef: RefObject<THREE.MeshPhysicalMaterial | null>;
  lipMaterialRef: RefObject<THREE.MeshStandardMaterial | null>;
}) {
  return (
    <group ref={groupRef} position={[0, 1.29, 0]} scale={0.001}>
      <mesh castShadow>
        <cylinderGeometry args={[0.12, 0.15, 0.13, 72]} />
        <meshPhysicalMaterial
          ref={materialRef}
          color="#090b0b"
          roughness={0.36}
          metalness={0.1}
          transparent
          opacity={0}
          clearcoat={0.45}
        />
      </mesh>
      <mesh position={[0, 0.075, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.13, 0.009, 12, 72]} />
        <meshStandardMaterial
          ref={lipMaterialRef}
          color="#c89a39"
          roughness={0.22}
          metalness={0.62}
          transparent
          opacity={0}
        />
      </mesh>
    </group>
  );
}

function BottleFill({
  refObject,
  materialRef,
}: {
  refObject: RefObject<THREE.Mesh | null>;
  materialRef: RefObject<THREE.MeshPhysicalMaterial | null>;
}) {
  return (
    <mesh ref={refObject} position={[0, -1.12, 0.52]} renderOrder={46}>
      <planeGeometry args={[0.16, 1.7]} />
      <meshPhysicalMaterial
        ref={materialRef}
        color="#9a6218"
        emissive="#b4741d"
        emissiveIntensity={0.26}
        roughness={0.24}
        metalness={0.02}
        transmission={0.18}
        thickness={0.3}
        transparent
        opacity={0}
        clearcoat={0.72}
        depthTest={false}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function BottleGlow({ materialRef }: { materialRef: RefObject<THREE.MeshBasicMaterial | null> }) {
  return (
    <mesh position={[0, -0.4, 0.2]} scale={[0.9, 1.65, 0.9]}>
      <sphereGeometry args={[0.62, 48, 48]} />
      <meshBasicMaterial ref={materialRef} color="#c89633" transparent opacity={0.08} depthWrite={false} />
    </mesh>
  );
}

function BottleCap({ refObject }: { refObject: RefObject<THREE.Group | null> }) {
  return (
    <group ref={refObject} position={[0, 1.62, 0]}>
      <mesh castShadow receiveShadow renderOrder={48}>
        <cylinderGeometry args={[0.31, 0.32, 0.72, 96, 1, true]} />
        <meshPhysicalMaterial
          color="#050606"
          roughness={0.2}
          metalness={0.18}
          clearcoat={1}
          clearcoatRoughness={0.16}
        />
      </mesh>
      <mesh position={[0, 0.36, 0]} renderOrder={49}>
        <cylinderGeometry args={[0.302, 0.306, 0.022, 96]} />
        <meshPhysicalMaterial color="#050606" roughness={0.18} metalness={0.2} clearcoat={1} />
      </mesh>
      <mesh position={[0, -0.18, 0]} renderOrder={49}>
        <cylinderGeometry args={[0.327, 0.327, 0.076, 96, 1, true]} />
        <meshStandardMaterial color="#c89632" roughness={0.18} metalness={0.88} />
      </mesh>
      <mesh position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={49}>
        <torusGeometry args={[0.305, 0.017, 14, 96]} />
        <meshStandardMaterial color="#080808" roughness={0.18} metalness={0.25} />
      </mesh>
      <mesh position={[0, -0.335, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={49}>
        <torusGeometry args={[0.316, 0.022, 14, 96]} />
        <meshStandardMaterial color="#060606" roughness={0.14} metalness={0.34} />
      </mesh>
      <mesh position={[0, -0.258, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={49}>
        <torusGeometry args={[0.312, 0.008, 10, 96]} />
        <meshStandardMaterial color="#101010" roughness={0.2} metalness={0.28} />
      </mesh>
      <mesh position={[0.325, 0.14, 0]} scale={[0.028, 0.052, 0.032]} renderOrder={51}>
        <sphereGeometry args={[1, 18, 12]} />
        <meshPhysicalMaterial color="#060606" roughness={0.2} metalness={0.2} clearcoat={0.8} />
      </mesh>
      <mesh position={[-0.325, 0.14, 0]} scale={[0.028, 0.052, 0.032]} renderOrder={51}>
        <sphereGeometry args={[1, 18, 12]} />
        <meshPhysicalMaterial color="#060606" roughness={0.2} metalness={0.2} clearcoat={0.8} />
      </mesh>
      <mesh position={[-0.13, 0.055, 0.314]} scale={[0.03, 0.58, 1]} renderOrder={50}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.24} depthWrite={false} />
      </mesh>
      <mesh position={[0.16, 0.05, 0.315]} scale={[0.022, 0.62, 1]} renderOrder={50}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#d9d9d4" transparent opacity={0.1} depthWrite={false} />
      </mesh>
    </group>
  );
}

function IngredientCluster({
  ingredientAssets,
  refs,
}: {
  ingredientAssets: IngredientConfig[];
  refs: MutableRefObject<THREE.Group[]>;
}) {
  return (
    <group>
      {ingredientAssets.map((ingredient, index) => (
        <group
          key={ingredient.id}
          ref={(node) => {
            if (node) refs.current[index] = node;
          }}
          position={ingredient.spawnPosition}
          scale={0.001}
        >
          <IngredientModel ingredient={ingredient} />
        </group>
      ))}
    </group>
  );
}

function IngredientModel({ ingredient }: { ingredient: IngredientConfig }) {
  const texture = useTexture(ingredient.assetPath);
  const heightByIngredient = {
    amla: 0.55,
    "aloe vera": 0.68,
    hibiscus: 0.72,
    tulsi: 0.58,
  } satisfies Record<IngredientConfig["id"], number>;
  const image = texture.image as HTMLImageElement | undefined;
  const aspect = image?.width && image?.height ? image.width / image.height : 1;
  const height = heightByIngredient[ingredient.id];
  const width = Math.min(height * aspect, 1.0);

  return (
    <group>
      <mesh position={[0, -0.03, -0.04]} scale={[1.12, 0.72, 1]}>
        <circleGeometry args={[Math.max(width, height) * 0.42, 32]} />
        <meshBasicMaterial color="#183d2a" transparent opacity={0.16} depthWrite={false} />
      </mesh>
      <mesh castShadow renderOrder={24}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          map={texture}
          transparent
          alphaTest={0.035}
          side={THREE.DoubleSide}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, -height * 0.46, 0.02]}>
        <sphereGeometry args={[0.035, 16, 10]} />
        <meshStandardMaterial color={ingredient.accent} emissive={ingredient.accent} emissiveIntensity={0.08} />
      </mesh>
    </group>
  );
}

function BlendOilMerge({
  groupRef,
  materialRef,
}: {
  groupRef: RefObject<THREE.Group | null>;
  materialRef: RefObject<THREE.MeshBasicMaterial | null>;
}) {
  const liquidShape = useMemo(() => {
    const points = Array.from({ length: 20 }, (_, index) => {
      const angle = (index / 20) * Math.PI * 2;
      const ripple = 1 + Math.sin(angle * 3.2) * 0.1 + Math.cos(angle * 4.7) * 0.06;
      return new THREE.Vector2(Math.cos(angle) * 0.18 * ripple, Math.sin(angle) * 0.065 * ripple);
    });

    const shape = new THREE.Shape();
    shape.moveTo(points[0].x, points[0].y);
    shape.splineThru([...points.slice(1), points[0]]);
    shape.closePath();
    return shape;
  }, []);

  return (
    <group ref={groupRef} position={[0, 1.42, 0.44]} scale={0.001}>
      <mesh renderOrder={66}>
        <shapeGeometry args={[liquidShape, 36]} />
        <meshBasicMaterial
          ref={materialRef}
          color="#b46b18"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthTest={false}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, -0.032, 0.012]} scale={[0.52, 0.36, 1]} renderOrder={67}>
        <shapeGeometry args={[liquidShape, 30]} />
        <meshBasicMaterial
          color="#8e4910"
          transparent
          opacity={0.42}
          side={THREE.DoubleSide}
          depthTest={false}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function OilOrb({
  meshRef,
  materialRef,
}: {
  meshRef: RefObject<THREE.Mesh | null>;
  materialRef: RefObject<THREE.MeshPhysicalMaterial | null>;
}) {
  const oilShape = useMemo(() => {
    const points = Array.from({ length: 18 }, (_, index) => {
      const angle = (index / 18) * Math.PI * 2;
      const ripple = 1 + Math.sin(angle * 3.1) * 0.12 + Math.cos(angle * 5.4) * 0.08;
      return new THREE.Vector2(Math.cos(angle) * 0.42 * ripple, Math.sin(angle) * 0.16 * ripple);
    });

    const shape = new THREE.Shape();
    shape.moveTo(points[0].x, points[0].y);
    shape.splineThru([...points.slice(1), points[0]]);
    shape.closePath();
    return shape;
  }, []);

  return (
    <mesh ref={meshRef} position={[0, 2.05, 0.1]} scale={0.04} castShadow renderOrder={64}>
      <shapeGeometry args={[oilShape, 40]} />
      <meshPhysicalMaterial
        ref={materialRef}
        color="#925715"
        emissive="#d38424"
        emissiveIntensity={0.34}
        roughness={0.12}
        metalness={0.04}
        transmission={0.04}
        thickness={0.58}
        transparent
        opacity={0}
        clearcoat={0.85}
        side={THREE.DoubleSide}
        toneMapped={false}
        depthWrite={false}
      />
    </mesh>
  );
}

function PourPipe({
  pipeMaterialRef,
  oilMaterialRef,
}: {
  pipeMaterialRef: RefObject<THREE.MeshPhysicalMaterial | null>;
  oilMaterialRef: RefObject<THREE.MeshBasicMaterial | null>;
}) {
  const oilCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.34, 0),
        new THREE.Vector3(0.035, 0.14, 0.015),
        new THREE.Vector3(-0.02, -0.04, 0.005),
        new THREE.Vector3(0, -0.28, 0),
      ]),
    [],
  );

  return (
    <group position={[0, 1.08, 0.44]}>
      <mesh renderOrder={62}>
        <tubeGeometry args={[oilCurve, 48, 0.04, 14, false]} />
        <meshPhysicalMaterial
          ref={pipeMaterialRef}
          color="#f9e8bd"
          roughness={0.05}
          transmission={0.72}
          thickness={0.2}
          transparent
          opacity={0}
          clearcoat={1}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0, 0]} renderOrder={63}>
        <tubeGeometry args={[oilCurve, 48, 0.024, 14, false]} />
        <meshBasicMaterial
          ref={oilMaterialRef}
          color="#9b5b14"
          transparent
          opacity={0}
          depthTest={false}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function useBottleSurfaceTextures() {
  const [frontLabelTexture, benefitsLabelTexture, backLabelTexture] = useTexture([
    "/assets/bottle/front-label.png",
    "/assets/bottle/benefits-label.png",
    "/assets/bottle/back-label.png",
  ]);

  [frontLabelTexture, benefitsLabelTexture, backLabelTexture].forEach((texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.anisotropy = 8;
  });

  return {
    frontLabelTexture,
    benefitsLabelTexture,
    backLabelTexture,
  };
}
