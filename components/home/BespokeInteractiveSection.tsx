'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { BespokeDesignConfig, DEFAULT_BESPOKE_DESIGN } from '@/lib/site-settings-types';

export const BespokeInteractiveSection: React.FC<{ config?: BespokeDesignConfig }> = ({ config }) => {
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const data = { ...DEFAULT_BESPOKE_DESIGN, ...config };
  if (!data.show) return null;

  // Positions around the photo are fixed (h1..h4); the words come from the admin
  const hotspots = data.labels.slice(0, 4).map((l, i) => ({ id: `h${i + 1}`, ...l }));
  const steps = data.steps.filter((s) => s.title || s.description);

  return (
    <section
      id="bespoke-design"
      style={{
        backgroundColor: '#ffffff',
        color: '#2d333e',
        borderBottom: '1px solid #e8e3dc',
        paddingTop: 'clamp(5rem, 8vw, 8rem)',
        paddingBottom: 'clamp(5rem, 8vw, 8rem)',
        overflow: 'hidden',
      }}
    >
      <div className="container">
        <div
          className="bsp-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(12, 1fr)',
            gap: 'clamp(2rem, 5vw, 4.5rem)',
            alignItems: 'center',
          }}
        >
          {/* Left Column: Narrative & Process Steps */}
          <div className="col-span-12 lg:col-span-6">
            <span
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.75rem',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.2em',
                color: '#4b5563',
                display: 'block',
                marginBottom: '1.25rem',
              }}
            >
              {data.eyebrow}
            </span>

            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(2.5rem, 5vw, 4rem)',
                lineHeight: 1.08,
                letterSpacing: '-0.02em',
                fontWeight: 500,
                color: '#2d333e',
                marginBottom: '1.5rem',
              }}
            >
              {data.headline}
            </h2>

            <p
              style={{
                fontSize: '1.0625rem',
                lineHeight: 1.75,
                color: '#374151',
                marginBottom: '3rem',
                maxWidth: '520px',
              }}
            >
              {data.description}
            </p>

            {/* 4 Steps Row */}
            <div
              className="bsp-steps"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '1rem',
                marginBottom: '3.5rem',
                borderTop: '1px solid rgba(0, 0, 0, 0.12)',
                paddingTop: '2rem',
              }}
            >
              {steps.map((step, i) => (
                <div key={i}>
                  <h4
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: '#2d333e',
                      marginBottom: '0.2rem',
                    }}
                  >
                    {step.title}
                  </h4>
                  <span
                    style={{
                      fontSize: '0.8125rem',
                      color: '#4b5563',
                      display: 'block',
                    }}
                  >
                    {step.description}
                  </span>
                </div>
              ))}
            </div>

            {/* Pill CTA Button */}
            {data.showButton && data.buttonText && (
            <Link
              href={data.buttonHref || '/contact'}
              className="btn btn-pill"
              style={{
                backgroundColor: 'transparent',
                color: '#2d333e',
                border: '1px solid #2d333e',
                padding: '0.875rem 2rem',
                fontSize: '0.8125rem',
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.75rem',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#374151';
                e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#2d333e';
              }}
            >
              <span>{data.buttonText}</span>
              <ArrowRight size={15} />
            </Link>
            )}
          </div>

          {/* Right Column: Interactive Annotated Luminaire */}
          <div className="col-span-12 lg:col-span-6">
            <div
              className="bsp-stage"
            >
              {/* Product Visual Centerpiece */}
              {data.imageUrl && (
              <div
                className="bsp-visual"
                style={{
                  position: 'relative',
                  transform: 'rotate(-12deg)',
                  filter: 'drop-shadow(0 20px 40px rgba(0, 0, 0, 0.2))',
                }}
              >
                <Image
                  src={data.imageUrl}
                  alt={data.imageAlt || data.headline}
                  fill
                  sizes="400px"
                  quality={90}
                  style={{
                    objectFit: 'cover',
                    borderRadius: '8px',
                  }}
                />
              </div>
              )}

              {/* Callouts: beside the photo on wide screens, under it otherwise (never on top of it) */}
              {hotspots.filter((spot) => spot.label || spot.value).map((spot) => {
                const isHovered = activeHotspot === spot.id;
                return (
                  <div
                    key={spot.id}
                    className={`bsp-spot bsp-spot-${spot.id}`}
                    onMouseEnter={() => setActiveHotspot(spot.id)}
                    onMouseLeave={() => setActiveHotspot(null)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      cursor: 'pointer',
                      zIndex: 20,
                      transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                      transition: 'transform 0.2s ease',
                    }}
                  >
                    {/* Ring Pin */}
                    <div
                      style={{
                        width: '16px',
                        height: '16px',
                        borderRadius: '50%',
                        border: '1.5px solid #2d333e',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: isHovered ? '#374151' : 'transparent',
                        transition: 'background-color 0.2s ease',
                      }}
                    >
                      <div
                        style={{
                          width: '4px',
                          height: '4px',
                          borderRadius: '50%',
                          backgroundColor: isHovered ? '#ffffff' : '#2d333e',
                        }}
                      />
                    </div>

                    {/* Annotation Text */}
                    <div className="bsp-label" style={{ display: 'flex', flexDirection: 'column' }}>
                      <span
                        style={{
                          fontFamily: 'var(--font-sans)',
                          fontSize: '0.625rem',
                          fontWeight: 600,
                          letterSpacing: '0.12em',
                          textTransform: 'uppercase',
                          color: '#4b5563',
                        }}
                      >
                        {spot.label}
                      </span>
                      <span
                        style={{
                          fontFamily: 'var(--font-sans)',
                          fontSize: '0.8125rem',
                          fontWeight: 600,
                          color: '#2d333e',
                        }}
                      >
                        {spot.value}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
