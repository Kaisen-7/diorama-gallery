"use client";

import { getAllProjects } from "@/data/projects";
import type { GalleryFallbackState, Project } from "@/lib/types";

export interface GalleryFallbackProps {
  state: GalleryFallbackState;
  message: string;
  projects?: Project[];
  onSelect?: (id: string) => void;
  onRetry?: () => void;
}

export default function GalleryFallback({
  state,
  message,
  projects,
  onSelect,
  onRetry,
}: GalleryFallbackProps) {
  const projectList = projects ?? getAllProjects();

  if (state === "no-webgl") {
    return (
      <div
        className="h-full w-full overflow-y-auto bg-slate-50 px-4 pt-24 pb-10 text-slate-900 sm:px-8"
        role="region"
        aria-label="Tampilan statis daftar proyek galeri"
      >
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-4 text-sm text-amber-900">
            <p className="font-semibold">Mode Statis (WebGL tidak tersedia)</p>
            <p className="mt-1 text-amber-800">{message}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projectList.map((project, index) => (
              <article
                key={project.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      0{index + 1}
                    </span>
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: project.model.accentColor ?? "#64748b",
                      }}
                      aria-hidden="true"
                    />
                  </div>
                  <h2 className="text-base font-semibold text-slate-900">
                    {project.title}
                  </h2>
                  <p className="text-sm font-medium text-slate-700">
                    {project.shortDescription}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {project.longDescription}
                  </p>
                </div>

                <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                  <ul className="flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-2">
                    {onSelect && (
                      <button
                        type="button"
                        onClick={() => onSelect(project.id)}
                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-700"
                      >
                        Buka Detail
                      </button>
                    )}
                    {project.externalLinks?.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
                      >
                        {link.label} ↗
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (state === "error") {
    return (
      <div
        className="flex h-full w-full items-center justify-center bg-slate-100 px-4 py-8 text-slate-900"
        role="alert"
      >
        <div className="w-full max-w-lg rounded-2xl border border-rose-200 bg-white p-6 shadow-md">
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-600">
            Gagal Memuat Adegan 3D
          </p>
          <h2 className="mt-1 text-lg font-semibold text-slate-900">
            Terjadi kendala saat memuat model
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {message}
          </p>

          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              Coba lagi
            </button>
          )}

          <div className="mt-6 border-t border-slate-200 pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Daftar Proyek Tersedia
            </p>
            <ul className="space-y-1.5">
              {projectList.map((project, index) => (
                <li key={project.id}>
                  {onSelect ? (
                    <button
                      type="button"
                      onClick={() => onSelect(project.id)}
                      className="text-sm font-medium text-slate-700 underline decoration-slate-300 underline-offset-4 hover:text-slate-950"
                    >
                      0{index + 1}. {project.title}
                    </button>
                  ) : (
                    <span className="text-sm text-slate-700">
                      0{index + 1}. {project.title}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex h-full w-full items-center justify-center bg-slate-100/90 px-4 py-8 text-slate-800 backdrop-blur-xs"
      role="status"
      aria-live="polite"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white/95 p-6 text-center shadow-sm">
        <div
          className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-3 border-slate-200 border-t-slate-800 motion-reduce:animate-none"
          aria-hidden="true"
        />
        <p className="text-sm font-semibold text-slate-900">{message}</p>
        <p className="mt-1 text-xs text-slate-500">
          Menyiapkan ruang diorama dan aset model 3D.
        </p>

        <div className="mt-5 border-t border-slate-100 pt-4 text-left">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Proyek di Galeri
          </p>
          <ul className="space-y-1.5">
            {projectList.map((project, index) => (
              <li key={project.id}>
                {onSelect ? (
                  <button
                    type="button"
                    onClick={() => onSelect(project.id)}
                    className="text-sm font-medium text-slate-700 underline decoration-slate-300 underline-offset-4 hover:text-slate-950"
                  >
                    0{index + 1}. {project.title}
                  </button>
                ) : (
                  <a
                    href={`#${project.slug}`}
                    className="text-sm font-medium text-slate-700 underline decoration-slate-300 underline-offset-4 hover:text-slate-950"
                  >
                    0{index + 1}. {project.title}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
