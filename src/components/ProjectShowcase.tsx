"use client";

import { useState } from "react";
import type { Project, SiteContent } from "@/content/types";
import { withBase } from "@/lib/site";

export function ProjectShowcase({
  c,
  project,
}: {
  c: SiteContent;
  project: Project;
}) {
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [carelinkTab, setCarelinkTab] = useState(0);

  if (project.screenshots) {
    const isDesktop = viewport === "desktop";
    const src = withBase(isDesktop ? project.screenshots.desktop : project.screenshots.mobile);
    const alt = isDesktop ? project.screenshots.altDesktop : project.screenshots.altMobile;

    return (
      <div className="border border-ink bg-paper-elevated">
        {/* Browser/Device Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-rule-strong" />
            <span className="font-mono text-[11.5px] text-ink-muted">{project.urlLabel}</span>
          </div>

          <div
            role="group"
            aria-label={project.title}
            className="inline-flex border border-rule-strong bg-paper"
          >
            <button
              type="button"
              aria-pressed={isDesktop}
              onClick={() => setViewport("desktop")}
              className={`px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors ${
                isDesktop
                  ? "bg-ink text-on-dark"
                  : "text-ink-soft hover:text-ink"
              }`}
            >
              {c.work.desktopView}
            </button>
            <button
              type="button"
              aria-pressed={!isDesktop}
              onClick={() => setViewport("mobile")}
              className={`px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors ${
                !isDesktop
                  ? "bg-ink text-on-dark"
                  : "text-ink-soft hover:text-ink"
              }`}
            >
              {c.work.mobileView}
            </button>
          </div>
        </div>

        {/* Screenshot Container */}
        <div className="flex items-center justify-center bg-paper-deep p-4 sm:p-6">
          {isDesktop ? (
            <div className="shot-frame aspect-[16/10] w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key="desktop"
                src={src}
                alt={alt}
                width={1280}
                height={800}
                className="shot-img h-full w-full object-cover object-top"
              />
            </div>
          ) : (
            <div className="shot-frame aspect-[9/16] w-full max-w-[230px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key="mobile"
                src={src}
                alt={alt}
                width={390}
                height={844}
                className="shot-img h-full w-full object-cover object-top"
              />
            </div>
          )}
        </div>

        <p className="border-t border-rule px-4 py-2 font-mono text-[11px] text-ink-muted">
          {project.screenshots.caption}
        </p>
      </div>
    );
  }

  // CareLink Authentic Architecture Plate (no fabricated screenshots)
  const plate = c.work.carelinkPlate;
  const activeTab = plate.tabs[carelinkTab] ?? plate.tabs[0];

  return (
    <div className="border border-ink bg-paper-elevated p-5 sm:p-6">
      <div className="border-b border-rule pb-3.5">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
          {plate.eyebrow}
        </p>
        <h4 className="mt-1.5 text-step-1b font-medium text-ink">{plate.title}</h4>
      </div>

      <div
        role="tablist"
        aria-label={plate.title}
        className="mt-4 flex flex-wrap gap-1.5"
      >
        {plate.tabs.map((tab, idx) => {
          const selected = idx === carelinkTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setCarelinkTab(idx)}
              className={`border px-3 py-1.5 font-mono text-[11px] transition-colors ${
                selected
                  ? "border-slate bg-slate text-on-accent"
                  : "border-rule-strong bg-paper text-ink-soft hover:border-ink hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="mt-4 border border-rule bg-paper p-4">
        <p className="text-[15px] font-semibold text-ink">{activeTab.heading}</p>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">{activeTab.summary}</p>
        <ul className="mt-4 space-y-2.5 border-t border-rule pt-3.5">
          {activeTab.items.map((item) => (
            <li key={item.key} className="grid gap-1 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-3">
              <span className="font-mono text-[11.5px] font-medium text-accent">
                {item.key}
              </span>
              <span className="text-[13.5px] leading-relaxed text-ink-soft">{item.detail}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
