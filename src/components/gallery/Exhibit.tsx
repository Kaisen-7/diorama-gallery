"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import type { Project } from "@/lib/types";

const DEFAULT_PODIUM_HEIGHT = 0.72;
const CLICK_DRAG_THRESHOLD_PX = 6;
const preloadedPaths = new Set<string>();

export function preloadModels(projects: readonly Project[]): void {
  for (const project of projects) {
    const modelPath = project.model.path;
    if (modelPath !== "none" && !preloadedPaths.has(modelPath)) {
      preloadedPaths.add(modelPath);
      useGLTF.preload(modelPath);
    }
  }
}

export interface ExhibitProps {
  project: Project;
  isSelected?: boolean;
  podiumHeight?: number;
  onSelect: (id: string) => void;
}

function GltfExhibitModel({
  path,
  scale,
}: {
  path: string;
  scale: number;
}) {
  const { scene } = useGLTF(path);

  const { clonedScene, yOffset } = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const box = new THREE.Box3().setFromObject(clone);
    const minY = Number.isFinite(box.min.y) ? box.min.y : 0;
    return {
      clonedScene: clone,
      yOffset: -minY * scale,
    };
  }, [scene, scale]);

  return (
    <primitive
      object={clonedScene}
      position={[0, yOffset, 0]}
      scale={scale}
    />
  );
}

function ProceduralCodeExhibit({
  accentColor,
  highlighted,
  scale,
}: {
  accentColor: string;
  highlighted: boolean;
  scale: number;
}) {
  const emissiveIntensity = highlighted ? 0.35 : 0.1;

  return (
    <group scale={scale}>
      {/* Keyboard base block */}
      <mesh position={[0, 0.08, 0.16]} castShadow receiveShadow>
        <boxGeometry args={[0.88, 0.12, 0.44]} />
        <meshStandardMaterial color="#1e293b" roughness={0.45} />
      </mesh>

      {/* Stylized colored keycaps */}
      <mesh position={[-0.22, 0.165, 0.16]} castShadow>
        <boxGeometry args={[0.24, 0.06, 0.24]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={emissiveIntensity}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0.06, 0.165, 0.16]} castShadow>
        <boxGeometry args={[0.2, 0.06, 0.24]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.35} />
      </mesh>
      <mesh position={[0.28, 0.165, 0.16]} castShadow>
        <boxGeometry args={[0.14, 0.06, 0.24]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.35} />
      </mesh>

      {/* Upright code terminal screen */}
      <mesh position={[0, 0.56, -0.18]} castShadow receiveShadow>
        <boxGeometry args={[0.82, 0.62, 0.12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>

      {/* Screen bezel inner display */}
      <mesh position={[0, 0.56, -0.115]}>
        <boxGeometry args={[0.7, 0.48, 0.02]} />
        <meshStandardMaterial
          color="#1e293b"
          emissive={accentColor}
          emissiveIntensity={highlighted ? 0.4 : 0.18}
          roughness={0.3}
        />
      </mesh>

      {/* Floating code line bars */}
      <mesh position={[-0.1, 0.66, -0.095]}>
        <boxGeometry args={[0.38, 0.05, 0.02]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.45}
        />
      </mesh>
      <mesh position={[-0.04, 0.55, -0.095]}>
        <boxGeometry args={[0.48, 0.05, 0.02]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
      <mesh position={[-0.14, 0.44, -0.095]}>
        <boxGeometry args={[0.28, 0.05, 0.02]} />
        <meshStandardMaterial color="#38bdf8" />
      </mesh>
    </group>
  );
}

export default function Exhibit({
  project,
  isSelected = false,
  podiumHeight = DEFAULT_PODIUM_HEIGHT,
  onSelect,
}: ExhibitProps) {
  const [hovered, setHovered] = useState(false);
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = "pointer";
    }
    return () => {
      if (hovered) {
        document.body.style.cursor = "auto";
      }
    };
  }, [hovered]);

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    pointerDownPos.current = {
      x: event.nativeEvent.clientX,
      y: event.nativeEvent.clientY,
    };
  };

  const handlePointerUp = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    if (!pointerDownPos.current) return;

    const dx = event.nativeEvent.clientX - pointerDownPos.current.x;
    const dy = event.nativeEvent.clientY - pointerDownPos.current.y;
    pointerDownPos.current = null;

    if (Math.hypot(dx, dy) <= CLICK_DRAG_THRESHOLD_PX) {
      onSelect(project.id);
    }
  };

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setHovered(true);
  };

  const handlePointerOut = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setHovered(false);
    pointerDownPos.current = null;
  };

  const { x, z } = project.model.position;
  const accentColor = project.model.accentColor ?? "#38bdf8";
  const highlighted = hovered || isSelected;
  const hoverScale = hovered ? 1.03 : 1;

  return (
    <group
      name={`exhibit-${project.id}`}
      position={[x, podiumHeight, z]}
      rotation={[0, project.model.rotationY ?? 0, 0]}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {/* Subtle interactive highlight ring on podium top */}
      <mesh
        position={[0, 0.008, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <ringGeometry args={[0.48, 0.58, 32]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={highlighted ? 0.65 : 0.12}
          transparent
          opacity={highlighted ? 0.85 : 0.3}
          roughness={0.4}
        />
      </mesh>

      <group scale={hoverScale}>
        {project.model.path === "none" ? (
          <ProceduralCodeExhibit
            accentColor={accentColor}
            highlighted={highlighted}
            scale={project.model.scale}
          />
        ) : (
          <GltfExhibitModel
            path={project.model.path}
            scale={project.model.scale}
          />
        )}
      </group>
    </group>
  );
}
