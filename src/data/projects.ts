import type { Project } from "@/lib/types";

export const PROJECTS: readonly Project[] = [
  {
    id: "ai-hayasaka-3d",
    slug: "ai-hayasaka-3d",
    title: "Ai Hayasaka 3D",
    shortDescription:
      "Model karakter chibi 3D Ai Hayasaka bergaya stilized untuk eksperimen galeri dan presentasi web interaktif.",
    longDescription:
      "Karakter chibi Ai Hayasaka yang dibangun dalam format glTF biner (.glb) berukuran ringan (457 KB) agar cepat dimuat di peramban. Model ini menjadi salah satu exhibit utama ruang diorama, menampilkan proporsi chibi, pencahayaan lembut, dan siluet bersih pada tampilan isometrik.",
    tags: ["3D Character", "glTF / GLB", "Chibi", "WebGL"],
    model: {
      path: "/models/ai-hayasaka-chibi.glb",
      position: { x: -2.2, z: -0.8 },
      scale: 0.72,
      rotationY: 0.45,
      accentColor: "#f59e0b",
    },
  },
  {
    id: "kuro-mascot-3d",
    slug: "kuro-mascot-3d",
    title: "Kuro Mascot 3D",
    shortDescription:
      "Maskot 3D Kuro generasi kedua (v2) dengan detail bentuk yang disempurnakan dan ukuran berkas teroptimasi.",
    longDescription:
      "Kuro Mascot v2 adalah revisi kedua maskot 3D Kuro dalam format .glb (704 KB). Dirancang untuk tampil konsisten pada sudut kamera isometrik maupun rotasi orbit terbatas, lengkap dengan warna tegas dan proporsi ramah layar web.",
    tags: ["Mascot", "3D Modeling", "glTF / GLB", "Diorama"],
    model: {
      path: "/models/kuro-mascot-v2.glb",
      position: { x: 0.4, z: -1.8 },
      scale: 0.72,
      rotationY: 0.15,
      accentColor: "#38bdf8",
    },
  },
  {
    id: "kuro-code-typing",
    slug: "game-mengetik-kode-bersama-kuro",
    title: "Game Mengetik Kode bersama Kuro",
    shortDescription:
      "Konsep permainan latihan mengetik cuplikan kode interaktif dengan Kuro sebagai pendamping latihan.",
    longDescription:
      "Proyek gim edukasi untuk melatih kecepatan dan akurasi mengetik sintaks pemrograman bersama maskot Kuro. Pada MVP galeri ini, exhibit ditampilkan menggunakan objek prosedural geometris yang merepresentasikan tombol dan blok kode di atas podium tanpa aset .glb eksternal.",
    tags: ["Game", "Typing", "Interactive", "Procedural 3D"],
    model: {
      path: "none",
      position: { x: 2.6, z: 0.2 },
      scale: 1,
      rotationY: -0.35,
      accentColor: "#10b981",
    },
  },
];

export function getAllProjects(): Project[] {
  return [...PROJECTS];
}

export function getProjectById(id: string): Project | undefined {
  return PROJECTS.find((project) => project.id === id);
}
