"use client";

import { useEffect, useRef } from "react";
import type { Project } from "@/lib/types";

export interface DetailPanelProps {
  project: Project | null;
  onClose: () => void;
}

export default function DetailPanel({ project, onClose }: DetailPanelProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, onClose]);

  useEffect(() => {
    if (project) {
      closeButtonRef.current?.focus();
    }
  }, [project]);

  if (!project) {
    return null;
  }

  const accentColor = project.model.accentColor ?? "#0f172a";
  const hasExternalLinks =
    Array.isArray(project.externalLinks) && project.externalLinks.length > 0;

  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-labelledby="detail-panel-title"
      className="detail-panel fixed inset-x-0 bottom-0 z-30 flex max-h-[72dvh] flex-col rounded-t-2xl border border-slate-200/90 bg-white/95 shadow-2xl backdrop-blur-md md:inset-x-auto md:top-6 md:right-6 md:bottom-20 md:max-h-none md:w-96 md:rounded-2xl"
    >
      {/* Mobile drag handle indicator */}
      <div className="flex justify-center pt-2.5 pb-1 md:hidden" aria-hidden="true">
        <span className="h-1 w-10 rounded-full bg-slate-300" />
      </div>

      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 px-5 py-4">
        <div className="min-w-0">
          <div className="mb-1.5 flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: accentColor }}
              aria-hidden="true"
            />
            <span className="font-mono text-xs uppercase tracking-wider text-slate-500">
              {project.model.path === "none" ? "Exhibit Prosedural" : "Model 3D GLB"}
            </span>
          </div>
          <h2
            id="detail-panel-title"
            className="text-lg font-semibold leading-snug text-slate-900"
          >
            {project.title}
          </h2>
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Tutup panel detail"
          className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          Tutup ✕
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-4">
        <p className="text-sm font-medium leading-relaxed text-slate-700">
          {project.shortDescription}
        </p>

        <p className="text-sm leading-relaxed text-slate-600">
          {project.longDescription}
        </p>

        {/* Tags */}
        {project.tags.length > 0 && (
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Tag
            </h3>
            <ul className="flex flex-wrap gap-1.5">
              {project.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* External links (only rendered when present) */}
        {hasExternalLinks && (
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Tautan Luar
            </h3>
            <ul className="space-y-2">
              {project.externalLinks?.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                  >
                    <span>{link.label}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Footer hint */}
      <div className="border-t border-slate-200/80 px-5 py-2.5 text-xs text-slate-500">
        Tekan <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[11px]">Esc</kbd> untuk menutup panel.
      </div>
    </aside>
  );
}
