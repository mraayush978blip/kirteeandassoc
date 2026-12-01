import React from 'react';
import { HeroSwipeSection } from '@/components/home/HeroSwipeSection';
import { DifferenceSection } from '@/components/home/DifferenceSection';
import { WhyChooseUsSection } from '@/components/home/WhyChooseUsSection';
import { BespokeInteractiveSection } from '@/components/home/BespokeInteractiveSection';
import { FlosBespokeProcessSection } from '@/components/home/FlosBespokeProcessSection';
import { ProjectCtaSection } from '@/components/home/ProjectCtaSection';
import {
  getSetting,
  DEFAULT_HERO_SLIDES,
  DEFAULT_PHILOSOPHY,
  DEFAULT_WHY_CHOOSE_US,
  DEFAULT_PROCESS,
  DEFAULT_PROJECT_CTA,
  DEFAULT_BESPOKE_DESIGN,
  BespokeDesignConfig,
  HeroSlideConfig,
  PhilosophyConfig,
  WhyChooseUsConfig,
  ProcessConfig,
  ProjectCtaConfig,
} from '@/lib/site-settings';

// Cached, and rebuilt at most once a minute. Saving in the admin console refreshes it at once.
export const revalidate = 60;

export default async function HomePage() {
  const [heroSlides, philosophy, whyChooseUs, process, projectCta, bespoke] = await Promise.all([
    getSetting<HeroSlideConfig[]>('hero_slides', DEFAULT_HERO_SLIDES),
    getSetting<PhilosophyConfig>('home_philosophy', DEFAULT_PHILOSOPHY),
    getSetting<WhyChooseUsConfig>('home_why_choose_us', DEFAULT_WHY_CHOOSE_US),
    getSetting<ProcessConfig>('home_process', DEFAULT_PROCESS),
    getSetting<ProjectCtaConfig>('home_project_cta', DEFAULT_PROJECT_CTA),
    getSetting<BespokeDesignConfig>('home_bespoke', DEFAULT_BESPOKE_DESIGN),
  ]);

  return (
    <>
      {/* 1. Hero Section with Touch & Drag Right/Left Image Swiping */}
      <HeroSwipeSection initialSlides={heroSlides} />

      {/* 2. The Kirtee & Associates Philosophy: 4 Strategic Pillars */}
      <DifferenceSection config={philosophy} />

      {/* 3. Why Choose Us: 4 Strategic Architectural & Engineering Value Pillars */}
      <WhyChooseUsSection config={whyChooseUs} />

      {/* 4. Bespoke by Design: from catalogue to creation */}
      <BespokeInteractiveSection config={bespoke} />

      {/* 5. Flos Bespoke Process: Design Thinking, Prototyping, Realization, Installation */}
      <FlosBespokeProcessSection config={process} />

      {/* 6. Specification Consultation CTA */}
      <ProjectCtaSection config={projectCta} />
    </>
  );
}

