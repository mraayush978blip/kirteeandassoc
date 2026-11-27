'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { X, ArrowRight } from 'lucide-react';
import type { ProjectConfig } from '@/lib/site-settings-types';
import { projectPhotoRatio } from '@/lib/project-layout';
import { ratioCss } from '@/lib/photo-grid';
import { ProjectRopes } from './ProjectRopes';

/** Editorial projects list: photos alternate right/left, with small captions beside them. */
export const ProjectsShowcase: React.FC<{ projects: ProjectConfig[] }> = ({ projects }) => {
  const [category, setCategory] = useState('');
  const [open, setOpen] = useState<ProjectConfig | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const categories = Array.from(new Set(projects.map((p) => p.category?.trim()).filter(Boolean) as string[]));
  const visible = category ? projects.filter((p) => p.category?.trim() === category) : projects;

  // Popup: close on Escape and stop the page behind it from scrolling
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <div className="pj-page">
      <div className="pj-container">
        <div className="pj-header">
          <div>
            <h1 className="pj-title">Projects</h1>
            {projects.length > 0 && (
              <span className="pj-count">
                {visible.length} {visible.length === 1 ? 'project' : 'projects'}
              </span>
            )}
          </div>
          {categories.length > 1 && (
            <div className="pj-filters" role="group" aria-label="Filter projects by category">
              {['', ...categories].map((c) => (
                <button key={c || 'all'} type="button" onClick={() => setCategory(c)} aria-pressed={category === c} className="pj-filter">
                  {c || 'All'}
                </button>
              ))}
            </div>
          )}
        </div>

        {visible.length === 0 ? (
          <p style={{ color: '#6b7280' }}>Projects will be added soon.</p>
        ) : (
          <div className="pj-list" ref={listRef}>
            <ProjectRopes listRef={listRef} layoutKey={visible.map((p) => `${p.id}:${p.imageShape || ''}`).join()} />
            {visible.map((p, i) => {
              const shape = p.imageShape === 'portrait' ? 'portrait' : 'landscape';
              const side = i % 2 === 0 ? 'right' : 'left';
              return (
                <article key={p.id} className={`pj-row pj-${shape} pj-${side}`}>
                  <button
                    type="button"
                    className="pj-media"
                    onClick={() => setOpen(p)}
                    aria-haspopup="dialog"
                    aria-label={`Read about ${p.title}`}
                    style={{ position: 'relative', overflow: 'hidden', aspectRatio: ratioCss(projectPhotoRatio(shape)) }}
                  >
                    {p.imageUrl && (
                      <Image
                        src={p.imageUrl}
                        alt={p.title}
                        fill
                        priority={i === 0}
                        sizes={shape === 'portrait' ? '(max-width: 760px) 80vw, 33vw' : '(max-width: 760px) 100vw, 66vw'}
                        style={{ objectFit: 'cover' }}
                      />
                    )}
                  </button>
                  <button type="button" className="pj-text" onClick={() => setOpen(p)} aria-haspopup="dialog">
                    <span className="pj-number">{String(i + 1).padStart(2, '0')}</span>
                    <span className="pj-name">{p.title}</span>
                    <span className="pj-place">{p.location}</span>
                    {p.description && <span className="pj-excerpt">{p.description}</span>}
                    <span className="pj-foot">
                      {(p.category || p.year) && <span className="pj-year">{[p.category, p.year].filter(Boolean).join(' · ')}</span>}
                      <span className="pj-view">
                        View project <ArrowRight size={14} />
                      </span>
                    </span>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {open && (
        <div role="dialog" aria-modal="true" aria-label={open.title} className="pj-overlay" onClick={() => setOpen(null)}>
          <div className="pj-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setOpen(null)} aria-label="Close" autoFocus className="pj-close">
              <X size={18} />
            </button>
            {open.imageUrl && (
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  maxWidth: open.imageShape === 'portrait' ? '380px' : '100%',
                  margin: '0 auto',
                  aspectRatio: ratioCss(projectPhotoRatio(open.imageShape)),
                  backgroundColor: '#f3f4f6',
                }}
              >
                <Image src={open.imageUrl} alt={open.title} fill sizes="(max-width: 760px) 100vw, 720px" style={{ objectFit: 'cover' }} />
              </div>
            )}
            <div style={{ padding: 'clamp(1.25rem, 3vw, 2rem)' }}>
              {(open.category || open.year) && <span className="pj-meta">{[open.category, open.year].filter(Boolean).join(' · ')}</span>}
              <h2 className="pj-modal-title">{open.title}</h2>
              <p style={{ margin: '0 0 1.1rem', fontSize: '0.875rem', color: '#4b5563' }}>{open.location}</p>
              {open.description && <p className="pj-description">{open.description}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
