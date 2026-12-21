"use client";

import { useState } from "react";
import Link from "next/link";
import type { SiteContent } from "@/content/types";

export function Plate00Schematic({ c }: { c: SiteContent }) {
  const projects = c.hero.schematicProjects;
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);

  const project = projects[selectedIdx] ?? projects[0];
  const activeLayer = project.layers[activeLayerIdx] ?? project.layers[0];
  const caseBase = c.lang === "ar" ? `/ar/case/${project.slug}/` : `/case/${project.slug}/`;

  return (
    <aside
      aria-label={c.hero.schematicTitle}
      className="relative border border-ink bg-paper-elevated p-5 sm:p-6"
    >
      {/* Subtle architectural corner marks */}
      <span aria-hidden="true" className="absolute -top-1 -start-1 h-2 w-2 border-t-2 border-s-2 border-accent" />
      <span aria-hidden="true" className="absolute -top-1 -end-1 h-2 w-2 border-t-2 border-e-2 border-accent" />
      <span aria-hidden="true" className="absolute -bottom-1 -start-1 h-2 w-2 border-b-2 border-s-2 border-accent" />
      <span aria-hidden="true" className="absolute -bottom-1 -end-1 h-2 w-2 border-b-2 border-e-2 border-accent" />

      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-3.5">
        <div>
          <p className="font-mono text-[11.5px] font-medium uppercase tracking-[0.12em] text-accent">
            {c.hero.schematicTitle}
          </p>
          <p className="mt-1 text-[13.5px] text-ink-soft">{c.hero.schematicSubtitle}</p>
        </div>
        <span className="tag tag--slate">{project.tag}</span>
      </div>

      {/* System tabs */}
      <div
        role="tablist"
        aria-label={c.hero.schematicTitle}
        className="mt-4 grid grid-cols-2 gap-1.5 sm:grid-cols-4"
      >
        {projects.map((p, idx) => {
          const active = idx === selectedIdx;
          return (
            <button
              key={p.slug}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setSelectedIdx(idx);
                setActiveLayerIdx(0);
              }}
              className={`border px-2.5 py-2 text-start font-mono text-[11.5px] transition-colors ${
                active
                  ? "border-ink bg-ink text-on-dark"
                  : "border-rule-strong bg-paper text-ink-soft hover:border-ink hover:text-ink"
              }`}
            >
              {p.name}
            </button>
          );
        })}
      </div>

      {/* Connected 4-layer stack schematic */}
      <div className="relative mt-5 space-y-2.5">
        {/* Vertical schematic bus SVG */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute top-4 bottom-4 start-[1.15rem] hidden w-4 sm:block"
          viewBox="0 0 16 200"
          preserveAspectRatio="none"
        >
          <line x1="8" y1="0" x2="8" y2="200" stroke="#8C8477" strokeWidth="1.2" strokeDasharray="3 3" />
        </svg>

        {project.layers.map((layer, idx) => {
          const isCurrent = idx === activeLayerIdx;
          return (
            <button
              key={layer.code}
              type="button"
              aria-pressed={isCurrent}
              onClick={() => setActiveLayerIdx(idx)}
              className={`relative flex w-full items-start gap-3 border p-3 text-start transition-colors ${
                isCurrent
                  ? "border-slate bg-paper"
                  : "border-rule bg-paper-elevated hover:border-rule-strong"
              }`}
            >
              <span
                className={`relative z-10 mt-0.5 grid h-7 w-7 shrink-0 place-items-center border font-mono text-[11.5px] font-medium ${
                  isCurrent
                    ? "border-slate bg-slate text-on-accent"
                    : "border-rule-strong bg-paper-elevated text-ink-soft"
                }`}
              >
                {layer.code}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-muted">
                  {layer.title}
                </span>
                <span className="mt-0.5 block text-[13.5px] font-medium text-ink">
                  {layer.summary}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Live architectural readout */}
      <div className="mt-4 border-t border-rule pt-4">
        <p className="font-mono text-[11.5px] uppercase tracking-[0.1em] text-slate">
          {activeLayer.code} · {activeLayer.title}
        </p>
        <p className="mt-1 text-[13.5px] leading-relaxed text-ink-soft">{activeLayer.detail}</p>
        <div className="mt-3 border border-rule bg-paper p-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-accent">
            {c.hero.schematicNoteLabel}
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{project.note}</p>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <Link
            href={caseBase}
            className="inline-flex items-center gap-1.5 font-mono text-[11.5px] font-medium uppercase tracking-[0.1em] text-accent underline underline-offset-4 hover:text-accent-deep"
          >
            {c.work.viewCase}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </aside>
  );
}
