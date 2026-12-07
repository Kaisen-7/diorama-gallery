"use client";

import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import DioramaRoom from "@/components/gallery/DioramaRoom";
import { preloadModels } from "@/components/gallery/Exhibit";
import GalleryFallback from "@/components/gallery/GalleryFallback";
import type { Project } from "@/lib/types";

export interface GalleryCanvasProps {
  projects: Project[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ??
      canvas.getContext("webgl") ??
      canvas.getContext("experimental-webgl");

    if (!gl) {
      return false;
    }

    if ("getExtension" in gl) {
      const loseContext = gl.getExtension("WEBGL_lose_context");
      loseContext?.loseContext();
    }
    return true;
  } catch {
    return false;
  }
}

interface SceneErrorBoundaryProps {
  onError: (error: Error) => void;
  children: ReactNode;
}

interface SceneErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  state: SceneErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    this.props.onError(error);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

function SuspenseLoadingSignal({
  onLoadingChange,
}: {
  onLoadingChange: (loading: boolean) => void;
}) {
  useEffect(() => {
    onLoadingChange(true);
    return () => {
      onLoadingChange(false);
    };
  }, [onLoadingChange]);

  return null;
}

// Kamera responsif: di layar tegak (ponsel) sudut pandang horizontal
// menyempit, jadi ruangan 10x10 terpotong bila kamera tetap di posisi
// desktop. Komponen ini menjauhkan kamera dan melebarkan fov sesuai
// rasio aspek viewport, dan memperbarui setiap kali ukuran berubah.
function ResponsiveCamera() {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);

  useEffect(() => {
    const aspect = size.width / size.height;
    const preset: { position: [number, number, number]; fov: number } =
      aspect >= 1.2
        ? { position: [9.5, 8.2, 9.5], fov: 34 }
        : aspect >= 0.8
          ? { position: [12.5, 10.8, 12.5], fov: 42 }
          : { position: [14, 12, 14], fov: 46 };
    camera.position.set(...preset.position);
    if (camera instanceof THREE.PerspectiveCamera) {
      // Mutasi langsung diperlukan di sini: React Three Fiber tidak
      // menyediakan cara deklaratif untuk mengubah fov kamera aktif.
      // eslint-disable-next-line react-hooks/immutability
      camera.fov = preset.fov;
      camera.updateProjectionMatrix();
    }
  }, [camera, size]);

  return null;
}

export default function GalleryCanvas({
  projects,
  selectedId,
  onSelect,
}: GalleryCanvasProps) {
  const [webglSupported] = useState<boolean>(() => detectWebGLSupport());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSceneLoading, setIsSceneLoading] = useState<boolean>(false);
  const [retryKey, setRetryKey] = useState<number>(0);
  const [viewport, setViewport] = useState({ width: 1280, height: 800 });

  useEffect(() => {
    const updateViewport = () =>
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    updateViewport();
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  // Jarak zoom maksimum mengikuti preset kamera responsif, supaya
  // pengguna ponsel tetap bisa menjauh sampai seluruh ruangan terlihat.
  const viewportAspect = viewport.width / viewport.height;
  const maxOrbitDistance =
    viewportAspect >= 1.2 ? 18 : viewportAspect >= 0.8 ? 24 : 28;

  useEffect(() => {
    if (webglSupported && !errorMessage) {
      preloadModels(projects);
    }
  }, [projects, webglSupported, errorMessage, retryKey]);

  const handleSceneError = useCallback((error: Error) => {
    setIsSceneLoading(false);
    setErrorMessage(
      error.message ||
        "Model 3D tidak dapat dimuat. Periksa koneksi atau ketersediaan berkas aset.",
    );
  }, []);

  const handleRetry = useCallback(() => {
    for (const project of projects) {
      if (project.model.path !== "none") {
        useGLTF.clear(project.model.path);
      }
    }
    setErrorMessage(null);
    setIsSceneLoading(false);
    setRetryKey((prev) => prev + 1);
  }, [projects]);

  if (!webglSupported) {
    return (
      <GalleryFallback
        state="no-webgl"
        message="Peramban atau perangkat Anda tidak mendukung WebGL. Seluruh koleksi proyek tetap dapat dibaca melalui daftar statis di bawah ini."
        projects={projects}
        onSelect={onSelect}
      />
    );
  }

  if (errorMessage) {
    return (
      <GalleryFallback
        state="error"
        message={errorMessage}
        projects={projects}
        onSelect={onSelect}
        onRetry={handleRetry}
      />
    );
  }

  return (
    <div
      className="gallery-canvas-container relative h-full w-full touch-none select-none"
      role="region"
      aria-label="Ruang Diorama Galeri Virtual 3D"
    >
      <SceneErrorBoundary key={`outer-${retryKey}`} onError={handleSceneError}>
        <Canvas
          key={`canvas-${retryKey}`}
          shadows
          dpr={[1, 2]}
          camera={{ position: [9.5, 8.2, 9.5], fov: 34, near: 0.1, far: 100 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener(
              "webglcontextlost",
              (event) => {
                event.preventDefault();
                handleSceneError(
                  new Error("Konteks WebGL terputus saat merender galeri 3D."),
                );
              },
              { once: true },
            );
          }}
        >
          <color attach="background" args={["#e8ecf1"]} />
          <ResponsiveCamera />
          <ambientLight intensity={0.75} />
          <hemisphereLight args={["#f8fafc", "#cbd5e1", 0.5]} />
          <directionalLight
            position={[8, 12, 6]}
            intensity={1.25}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-camera-near={1}
            shadow-camera-far={30}
            shadow-camera-left={-8}
            shadow-camera-right={8}
            shadow-camera-top={8}
            shadow-camera-bottom={-8}
          />

          <SceneErrorBoundary
            key={`inner-${retryKey}`}
            onError={handleSceneError}
          >
            <Suspense
              fallback={
                <SuspenseLoadingSignal onLoadingChange={setIsSceneLoading} />
              }
            >
              <DioramaRoom
                projects={projects}
                selectedId={selectedId}
                onSelect={onSelect}
              />
            </Suspense>
          </SceneErrorBoundary>

          <OrbitControls
            makeDefault
            enablePan={false}
            enableDamping
            dampingFactor={0.08}
            minDistance={6}
            maxDistance={maxOrbitDistance}
            minPolarAngle={Math.PI / 6}
            maxPolarAngle={Math.PI / 2 - 0.12}
            target={[0, 0.7, 0]}
          />
        </Canvas>
      </SceneErrorBoundary>

      {isSceneLoading && (
        <div className="absolute inset-0 z-20">
          <GalleryFallback
            state="loading"
            message="Memuat model 3D galeri..."
            projects={projects}
            onSelect={onSelect}
          />
        </div>
      )}
    </div>
  );
}
