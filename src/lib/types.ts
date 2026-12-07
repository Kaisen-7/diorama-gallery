export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectPosition {
  x: number;
  z: number;
}

export type ProjectModelPath = `/models/${string}.glb` | "none";

export interface ProjectModelConfig {
  /** Path publik menuju file .glb di public/models atau "none" untuk bentuk prosedural */
  path: ProjectModelPath;
  /** Posisi podium pada bidang lantai ruangan (sumbu X dan Z) */
  position: ProjectPosition;
  /** Faktor skala seragam untuk model 3D di atas podium */
  scale: number;
  /** Rotasi opsional pada sumbu Y dalam radian */
  rotationY?: number;
  /** Warna aksen opsional untuk podium/objek prosedural */
  accentColor?: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  longDescription: string;
  tags: string[];
  externalLinks?: ProjectLink[];
  model: ProjectModelConfig;
}

export type GalleryFallbackState = "loading" | "error" | "no-webgl";
