import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getSetting,
  DEFAULT_PROJECTS,
  DEFAULT_PROJECT_SETTINGS,
  ProjectConfig,
  ProjectSettings,
} from '@/lib/site-settings';
import { ProjectsShowcase } from '@/components/projects/ProjectsShowcase';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Architectural lighting projects.',
};

export default async function ProjectsPage() {
  const [settings, projects] = await Promise.all([
    getSetting<ProjectSettings>('project_settings', DEFAULT_PROJECT_SETTINGS),
    getSetting<ProjectConfig[]>('site_projects', DEFAULT_PROJECTS),
  ]);

  // Switched off in the admin console: the page does not exist for visitors
  if (!settings?.showOnWebsite) notFound();

  const ordered = [...(Array.isArray(projects) ? projects : [])].sort((a, b) => (a.order || 0) - (b.order || 0));

  return <ProjectsShowcase projects={ordered} />;
}
