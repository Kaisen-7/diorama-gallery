"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import DetailPanel from "@/components/gallery/DetailPanel";
import GalleryFallback from "@/components/gallery/GalleryFallback";
import { getAllProjects, getProjectById } from "@/data/projects";

const GalleryCanvas = dynamic(
  () => import("@/components/gallery/GalleryCanvas"),
  {
    ssr: false,
    loading: () => (
      <GalleryFallback
        state="loading"
        message="Memuat ruang diorama 3D..."
      />
    ),
  },
);

const projects = getAllProjects();

export default function HomePage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedProject = selectedId ? (getProjectById(selectedId) ?? null) : null;

  return (
    <main className="relative flex h-dvh w-full flex-col overflow-hidden bg-slate-100 text-slate-900">
      <header className="pointer-events-none absolute top-0 left-0 z-10 flex w-full items-start justify-between p-4 sm:p-6">
        <div className="pointer-events-auto rounded-xl border border-slate-200/80 bg-white/85 px-4 py-2.5 shadow-sm backdrop-blur-md">
          <h1 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
            Galeri Virtual 3D
          </h1>
          <p className="text-xs text-slate-600">
            Seret untuk memutar, cubit atau gulir untuk zoom, klik exhibit untuk
            detail.
          </p>
        </div>
      </header>

      <section className="relative flex-1 overflow-hidden">
        <GalleryCanvas
          projects={projects}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </section>

      <DetailPanel
        project={selectedProject}
        onClose={() => setSelectedId(null)}
      />

      <nav
        aria-label="Daftar proyek galeri"
        className="z-10 border-t border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur-md"
      >
        <ul className="mx-auto flex max-w-4xl flex-nowrap items-center justify-start gap-2 overflow-x-auto sm:justify-center">
          {projects.map((project, index) => {
            const isSelected = project.id === selectedId;
            return (
              <li key={project.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(project.id)}
                  aria-pressed={isSelected}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:text-sm ${
                    isSelected
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <span className="mr-1.5 font-mono text-[0.75em] opacity-70">
                    0{index + 1}
                  </span>
                  {project.title}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </main>
  );
}
