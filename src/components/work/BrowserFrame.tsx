"use client";

import Image from "next/image";
import { useState } from "react";

import type { Project } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { ProjectArtwork } from "./ProjectArtwork";

export function displayUrl(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

export function BrowserFrame({ project }: { project: Project }) {
  const url = project.liveUrl || project.repoUrl;
  const shown = displayUrl(url);
  const screens = project.gallery?.length
    ? project.gallery
    : project.screenshot
      ? [
          {
            url: project.screenshot.url,
            alt:
              project.screenshot.alt ||
              `${project.title} live screenshot from ${shown}`,
            label: "Overview",
          },
        ]
      : [];
  const [activeIdx, setActiveIdx] = useState(0);
  const current = screens[activeIdx] ?? screens[0];

  return (
    <div className="overflow-hidden rounded-2xl border border-[#2D6DC4]/20 bg-[#FEFCF4] shadow-[0_18px_50px_rgba(21,21,21,0.08)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2D6DC4]/15 bg-[#F1EFED] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#9BA1A5]/50" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#9BA1A5]/50" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#9BA1A5]/50" />
        </div>
        <div className="flex min-w-0 flex-1 items-center justify-center">
          <div className="font-mono-code truncate rounded-md border border-[#9BA1A5]/25 bg-[#FEFCF4] px-4 py-1 text-[11px] text-[#151515]/75">
            {shown}
            {screens.length > 1 && current ? ` · ${current.label}` : ""}
          </div>
        </div>
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mori-semibold inline-flex shrink-0 items-center gap-1.5 text-[11px] uppercase tracking-[0.06em] text-[#2D6DC4] underline underline-offset-4 transition-colors hover:text-[#151515]"
          >
            <span>OPEN LIVE</span>
            <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>

      {screens.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#9BA1A5]/20 bg-[#FEFCF4] px-4 py-2.5 sm:px-6">
          {screens.map((screen, idx) => (
            <button
              key={screen.url}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={cn(
                "font-mono-code cursor-pointer rounded-full border px-3 py-1 text-[11px] transition-colors",
                idx === activeIdx
                  ? "border-[#2D6DC4] bg-[#2D6DC4] text-[#FEFCF4]"
                  : "border-[#9BA1A5]/30 bg-[#F1EFED]/60 text-[#151515]/75 hover:border-[#2D6DC4] hover:text-[#2D6DC4]",
              )}
            >
              {screen.label}
            </button>
          ))}
        </div>
      )}

      {current ? (
        <div className="relative w-full bg-[#F4F1EA]">
          <Image
            src={current.url}
            alt={current.alt}
            width={1600}
            height={1000}
            sizes="(min-width: 1280px) 1180px, 100vw"
            className="block h-auto w-full object-cover object-top"
          />
        </div>
      ) : (
        <div className="aspect-[16/9] w-full">
          <ProjectArtwork
            cover={project.cover}
            theme={project.artTheme}
            variant="color"
          />
        </div>
      )}
    </div>
  );
}
