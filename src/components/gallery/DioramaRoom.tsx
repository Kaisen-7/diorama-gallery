"use client";

import { Suspense, useEffect, useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import Exhibit from "@/components/gallery/Exhibit";
import type { Project } from "@/lib/types";

export const PODIUM_HEIGHT = 0.72;

export interface DioramaRoomProps {
  projects: Project[];
  selectedId?: string | null;
  onSelect: (id: string) => void;
}

interface RoomPropSpec {
  id: string;
  path: string;
  position: [number, number, number];
  rotationY?: number;
  scale: number;
}

const ROOM_PROPS: readonly RoomPropSpec[] = [
  {
    id: "bookcase-open",
    path: "/models/bookcaseOpen.glb",
    position: [-4.7, 0, -4.35],
    scale: 2,
  },
  {
    id: "desk",
    path: "/models/desk.glb",
    position: [-3.2, 0, -4.15],
    scale: 2,
  },
  {
    id: "plant-small",
    path: "/models/plantSmall2.glb",
    position: [-1.1, 0, -4.45],
    scale: 3.2,
  },
  {
    id: "cabinet-tv",
    path: "/models/cabinetTelevision.glb",
    position: [1.9, 0, -4.35],
    scale: 2,
  },
  {
    id: "lamp-floor",
    path: "/models/lampRoundFloor.glb",
    position: [4.15, 0, -4.35],
    scale: 2,
  },
  {
    id: "rug-rectangle",
    path: "/models/rugRectangle.glb",
    position: [-4.4, 0.005, 4.35],
    scale: 2,
  },
  {
    id: "lounge-sofa",
    path: "/models/loungeSofa.glb",
    position: [-3.85, 0, 4.25],
    rotationY: Math.PI / 2,
    scale: 1.9,
  },
  {
    id: "table-coffee",
    path: "/models/tableCoffee.glb",
    position: [-2.35, 0, 3.45],
    scale: 1.7,
  },
  {
    id: "lounge-chair",
    path: "/models/loungeDesignChair.glb",
    position: [-1.55, 0, 3.95],
    rotationY: Math.PI,
    scale: 1.7,
  },
  {
    id: "fox-artifact",
    path: "/models/Fox.glb",
    position: [3.4, 0.01, 2.3],
    rotationY: -Math.PI * 0.72,
    scale: 0.01,
  },
];

function RoomPropModel({ prop }: { prop: RoomPropSpec }) {
  const { scene } = useGLTF(prop.path);

  const clonedScene = useMemo(() => {
    // Model ber-skeleton (mis. Fox.glb, satu-satunya model animasi di
    // sini) rusak bila di-clone dengan scene.clone(true): skeleton hasil
    // clone tidak terikat dengan benar sehingga model tampil ambruk atau
    // tidak terlihat sama sekali. Model seperti itu hanya dipakai sekali,
    // jadi pakai scene aslinya tanpa clone. Model statis tetap di-clone.
    let hasSkinnedMesh = false;
    scene.traverse((child) => {
      if (child instanceof THREE.SkinnedMesh) {
        hasSkinnedMesh = true;
      }
    });
    if (hasSkinnedMesh) {
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      return scene;
    }
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  return (
    <primitive
      object={clonedScene}
      position={prop.position}
      rotation={[0, prop.rotationY ?? 0, 0]}
      scale={prop.scale}
    />
  );
}

function PodiumNumberPlaque({
  label,
  accentColor,
}: {
  label: string;
  accentColor: string;
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, 256, 128);

      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 8;
      ctx.strokeRect(8, 8, 240, 112);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 64px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 128, 68);
    }

    const canvasTexture = new THREE.CanvasTexture(canvas);
    canvasTexture.colorSpace = THREE.SRGBColorSpace;
    canvasTexture.needsUpdate = true;
    return canvasTexture;
  }, [label, accentColor]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <mesh position={[0, 0.38, 0.665]}>
      <planeGeometry args={[0.42, 0.21]} />
      <meshStandardMaterial map={texture} roughness={0.45} />
    </mesh>
  );
}

function Podium({
  project,
  index,
  isSelected,
}: {
  project: Project;
  index: number;
  isSelected: boolean;
}) {
  const { x, z } = project.model.position;
  const accentColor = project.model.accentColor ?? "#64748b";
  const label = String(index + 1).padStart(2, "0");

  return (
    <group position={[x, 0, z]}>
      {/* Base plinth */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.44, 0.08, 1.44]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
      </mesh>

      {/* Main pedestal body */}
      <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.32, 0.6, 1.32]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.55} />
      </mesh>

      {/* Top cap */}
      <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.4, 0.04, 1.4]} />
        <meshStandardMaterial
          color={isSelected ? accentColor : "#e2e8f0"}
          emissive={isSelected ? accentColor : "#000000"}
          emissiveIntensity={isSelected ? 0.25 : 0}
          roughness={0.4}
        />
      </mesh>

      {/* Front number label */}
      <PodiumNumberPlaque label={label} accentColor={accentColor} />
    </group>
  );
}

export default function DioramaRoom({
  projects,
  selectedId = null,
  onSelect,
}: DioramaRoomProps) {
  return (
    <group name="diorama-room">
      {/* Main floor slab: top at y = 0 */}
      <mesh position={[0, -0.14, 0]} receiveShadow>
        <boxGeometry args={[10, 0.28, 10]} />
        <meshStandardMaterial color="#e5dccb" roughness={0.85} />
      </mesh>

      {/* Diorama outer base plinth */}
      <mesh position={[0, -0.35, 0]} receiveShadow>
        <boxGeometry args={[10.32, 0.14, 10.32]} />
        <meshStandardMaterial color="#334155" roughness={0.75} />
      </mesh>

      {/* Back low wall (along z = -5) */}
      <mesh position={[-0.14, 1.12, -5.14]} castShadow receiveShadow>
        <boxGeometry args={[10.28, 2.8, 0.28]} />
        <meshStandardMaterial color="#f4f1ea" roughness={0.85} />
      </mesh>

      {/* Back wall baseboard */}
      <mesh position={[0, 0.08, -4.97]} receiveShadow>
        <boxGeometry args={[10, 0.16, 0.06]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
      </mesh>

      {/* Left low wall (along x = -5) */}
      <mesh position={[-5.14, 1.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 2.8, 10]} />
        <meshStandardMaterial color="#ede9df" roughness={0.85} />
      </mesh>

      {/* Left wall baseboard */}
      <mesh position={[-4.97, 0.08, 0]} receiveShadow>
        <boxGeometry args={[0.06, 0.16, 10]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
      </mesh>

      {/* Curated furniture & decorative diorama props */}
      <Suspense fallback={null}>
        <group name="diorama-furniture">
          {ROOM_PROPS.map((prop) => (
            <RoomPropModel key={prop.id} prop={prop} />
          ))}
        </group>
      </Suspense>

      {/* Exhibit podiums positioned dynamically from project data */}
      <group name="diorama-podiums">
        {projects.map((project, index) => (
          <Podium
            key={project.id}
            project={project}
            index={index}
            isSelected={project.id === selectedId}
          />
        ))}
      </group>

      {/* Interactive exhibits mounted atop their podiums */}
      <group name="diorama-exhibits">
        {projects.map((project) => (
          <Exhibit
            key={project.id}
            project={project}
            isSelected={project.id === selectedId}
            podiumHeight={PODIUM_HEIGHT}
            onSelect={onSelect}
          />
        ))}
      </group>
    </group>
  );
}
