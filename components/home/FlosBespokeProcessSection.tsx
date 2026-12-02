'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { useSiteImages } from '@/lib/useSiteImages';

import { ProcessConfig, DEFAULT_PROCESS } from '@/lib/site-settings-types';

interface FlosBespokeProcessSectionProps {
  config?: ProcessConfig;
}

export const FlosBespokeProcessSection: React.FC<FlosBespokeProcessSectionProps> = ({ config }) => {
  const data = config || DEFAULT_PROCESS;
  const stepsList = data.steps || DEFAULT_PROCESS.steps;
  const { getImage } = useSiteImages();
  const [activeStep, setActiveStep] = useState(0);

  return (
    <section
      id="bespoke-process"
      aria-label="Bespoke Process"
      style={{
        backgroundColor: '#ffffff',
        color: '#2d333e',
        paddingTop: 'clamp(3.5rem, 6vw, 6.5rem)',
        paddingBottom: 'clamp(3.5rem, 6vw, 6.5rem)',
        overflow: 'hidden',
      }}
    >
      <div className="container">
        <div className="bespoke-grid">
          {/* Left Column: Image corresponding to active step (Desktop) */}
          <div className="bespoke-image-container bespoke-desktop-image">
            {stepsList.map((step, idx) => {
              const isActive = idx === activeStep;
              const fallback = getImage(step.slotId, step.image, step.imageAlt);
              const resolved = {
                url: step.image || fallback.url,
                alt: step.imageAlt || fallback.alt,
              };
              return (
                <div
                  key={idx}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    opacity: isActive ? 1 : 0,
                    transition: 'opacity 0.6s ease',
                    pointerEvents: 'none',
                  }}
                >
                  <Image
                    src={resolved.url}
                    alt={resolved.alt}
                    fill
                    quality={90}
                    sizes="(max-width: 1024px) 100vw, 65vw"
                    style={{
                      objectFit: 'cover',
                      objectPosition: 'center',
                    }}
                  />
                </div>
              );
            })}
          </div>

          {/* Right Column: Interactive Process Accordion List */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            {/* Overline header */}
            <span
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.18em',
                color: '#2d333e',
                display: 'block',
                marginBottom: 'clamp(1.75rem, 3vw, 2.5rem)',
              }}
            >
              {data.eyebrow || 'BESPOKE COMMISSIONING & ENGINEERING'}
            </span>

            {/* Accordion Steps List */}
            <div
              role="tablist"
              aria-label="Bespoke Process Steps"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'clamp(1.25rem, 2.5vw, 1.85rem)',
              }}
            >
              {stepsList.map((step, idx) => {
                const isActive = idx === activeStep;
                const fallback = getImage(step.slotId, step.image, step.imageAlt);
                const stepResolved = {
                  url: step.image || fallback.url,
                  alt: step.imageAlt || fallback.alt,
                };
                return (
                  <div
                    key={idx}
                    role="tab"
                    aria-selected={isActive}
                    tabIndex={0}
                    onClick={() => setActiveStep(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveStep(idx);
                      }
                    }}
                    style={{
                      cursor: 'pointer',
                      userSelect: 'none',
                      outline: 'none',
                    }}
                    className="bespoke-step-item"
                  >
                    {/* Step Title (Design Thinking, Prototyping, ...) */}
                    <h3
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontSize: 'clamp(1.75rem, 3.2vw, 2.65rem)',
                        fontWeight: 400,
                        lineHeight: 1.15,
                        letterSpacing: '-0.02em',
                        color: isActive ? '#2d333e' : '#a8a8a8',
                        margin: 0,
                        transition: 'color 0.3s ease',
                        overflowWrap: 'break-word',
                        wordBreak: 'break-word',
                      }}
                      className="bespoke-title"
                    >
                      {step.title}
                    </h3>

                    {/* Step Description & Mobile Inline Visual (smooth expand when active) */}
                    <div
                      style={{
                        maxHeight: isActive ? '1200px' : '0px',
                        opacity: isActive ? 1 : 0,
                        overflow: 'hidden',
                        transition:
                          'max-height 0.45s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease, margin-top 0.4s ease',
                        marginTop: isActive ? '0.85rem' : '0px',
                      }}
                    >
                      {/* Mobile Inline Visual */}
                      <div
                        className="bespoke-mobile-image"
                        style={{
                          position: 'relative',
                          width: '100%',
                          aspectRatio: '4 / 3',
                          borderRadius: '6px',
                          overflow: 'hidden',
                          marginBottom: '1.25rem',
                        }}
                      >
                        <Image quality={90}
                          src={stepResolved.url}
                          alt={stepResolved.alt}
                          fill
                          sizes="100vw"
                          style={{
                            objectFit: 'cover',
                            objectPosition: 'center',
                          }}
                        />
                      </div>

                      <p
                        style={{
                          fontFamily: 'var(--font-sans)',
                          fontSize: '0.9375rem',
                          lineHeight: 1.65,
                          color: '#4b5563',
                          maxWidth: '440px',
                          margin: 0,
                          overflowWrap: 'break-word',
                        }}
                      >
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Optional button (switched on in the admin) */}
            {data.showButton && data.buttonText && (
              <div style={{ marginTop: 'clamp(2.5rem, 4vw, 3.5rem)' }}>
                <Link href={data.buttonHref || '/contact'} className="outline-cta">
                  <span>{data.buttonText}</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
