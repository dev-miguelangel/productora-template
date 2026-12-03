"use client";

import { AboutContact } from "../about-contact";
import { Hero } from "../hero";
import { PortfolioGrid } from "../portfolio-grid";
import { SiteHeader } from "../site-header";
import type { LayoutProps } from "./shared";

/** Diseño original: cuadro de cine 2.39:1 con el nombre sobre la franja negra. */
export function CinemaLayout({ settings, projects, showreel, onOpen }: LayoutProps) {
  return (
    <>
      <SiteHeader settings={settings} />
      <main>
        <Hero settings={settings} showreel={showreel} onPlay={onOpen} />
        <PortfolioGrid projects={projects} categories={settings.categories} onOpen={onOpen} />
        <AboutContact settings={settings} />
      </main>
    </>
  );
}
