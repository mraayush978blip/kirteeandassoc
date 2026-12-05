'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Product, ProductSpecification } from '@/types/product';
import { ChevronLeft, ChevronRight, Download, X, Maximize2 } from 'lucide-react';
import { galleryRows, ratioCss } from '@/lib/photo-grid';
import { useScrollLock } from '@/lib/useScrollLock';
import { YoutubeIcon, InstagramIcon } from '@/components/ui/Icons';
import { externalUrl } from '@/lib/external-url';

export interface ArtemideProductDetailProps {
  product: Product;
  relatedProducts: Product[];
}

export const ArtemideProductDetail: React.FC<ArtemideProductDetailProps> = ({
  product,
  relatedProducts,
}) => {
  const allImages = (product.heroCarouselImages && product.heroCarouselImages.length > 0)
    ? product.heroCarouselImages
    : [product.heroImage, ...(product.gallery || [])].filter(Boolean);
  const pinnedIndex = allImages.findIndex(
    (img) => img.isPrimary || (product.heroImage && img.url === product.heroImage.url)
  );
  const [currentImageIndex, setCurrentImageIndex] = useState(pinnedIndex >= 0 ? pinnedIndex : 0);
  const [selectedPhoto, setSelectedPhoto] = useState<{
    url: string;
    alt: string;
    caption: string;
  } | null>(null);

  // Photo popup: the page behind does not scroll, and Escape closes it
  useScrollLock(Boolean(selectedPhoto));
  useEffect(() => {
    if (!selectedPhoto) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSelectedPhoto(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selectedPhoto]);

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
  };

  // Phone swipe on the top slider (the arrows are hidden on small screens)
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    // Two fingers are not a swipe
    swipeStart.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start || allImages.length < 2) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return; // a tap or a page scroll
    if (dx < 0) nextImage();
    else prevImage();
  };

  // Photo grid = exactly the rows the admin built. Nothing is auto-added.
  const photoRows = galleryRows(product.gallery || []);

  return (
    <div style={{ backgroundColor: '#ffffff', minHeight: '100vh', overflowX: 'hidden' }}>
      {/* ========================================================= */}
      {/* 1. TOP HERO LUMINAIRE CAROUSEL SLIDER */}
      {/* ========================================================= */}
      <section
        className="product-hero-stage"
        aria-label={`${product.name} Gallery Showcase`}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => (swipeStart.current = null)}
        style={{
          // Up/down still scrolls the page; sideways is ours
          touchAction: 'pan-y',
          position: 'relative',
          width: '100%',
          background: 'linear-gradient(135deg, #dcdcdc 0%, #ebebeb 45%, #f6f6f6 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {allImages.length > 0 && (
          <div style={{ position: 'absolute', inset: 0 }}>
            <Image
              src={allImages[currentImageIndex].url}
              alt={allImages[currentImageIndex].alt || product.name}
              fill
              priority
              quality={90}
              sizes="100vw"
              style={{
                objectFit: 'cover',
                objectPosition: 'center center',
                transition: 'opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />
          </div>
        )}

        {/* Floating Minimalist Left Arrow */}
        {allImages.length > 1 && (
          <button
            type="button"
            className="product-hero-arrow"
            onClick={prevImage}
            aria-label="Previous luminaire view"
            style={{
              position: 'absolute',
              left: 'clamp(1rem, 3.5vw, 3rem)',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'transparent',
              border: 'none',
              color: '#ffffff',
              cursor: 'pointer',
              padding: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'transform 0.2s ease, opacity 0.2s ease',
              textShadow: '0 2px 8px rgba(0,0,0,0.5)',
              opacity: 0.9,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '1';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '0.9';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
            }}
          >
            <ChevronLeft size={32} strokeWidth={1.5} />
          </button>
        )}

        {/* Floating Minimalist Right Arrow */}
        {allImages.length > 1 && (
          <button
            type="button"
            className="product-hero-arrow"
            onClick={nextImage}
            aria-label="Next luminaire view"
            style={{
              position: 'absolute',
              right: 'clamp(1rem, 3.5vw, 3rem)',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'transparent',
              border: 'none',
              color: '#ffffff',
              cursor: 'pointer',
              padding: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'transform 0.2s ease, opacity 0.2s ease',
              textShadow: '0 2px 8px rgba(0,0,0,0.5)',
              opacity: 0.9,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '1';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '0.9';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
            }}
          >
            <ChevronRight size={32} strokeWidth={1.5} />
          </button>
        )}

        {/* Bottom Pagination Dots */}
        {allImages.length > 1 && (
          <div
            style={{
              position: 'absolute',
              bottom: '1.75rem',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              zIndex: 10,
            }}
          >
            {allImages.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setCurrentImageIndex(idx)}
                style={{
                  width: idx === currentImageIndex ? '8px' : '6px',
                  height: idx === currentImageIndex ? '8px' : '6px',
                  borderRadius: '50%',
                  backgroundColor: idx === currentImageIndex ? '#ffffff' : 'rgba(255, 255, 255, 0.45)',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                  transition: 'all 0.25s ease',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* ========================================================= */}
      {/* 2. TITLE & EDITORIAL STORY */}
      {/* ========================================================= */}
      <section
        style={{
          paddingTop: 'clamp(1.75rem, 3vw, 2.75rem)',
          paddingBottom: 'clamp(2rem, 3.5vw, 3.25rem)',
          backgroundColor: '#ffffff',
          color: '#111827',
        }}
      >
        <div className="container" style={{ maxWidth: '1440px' }}>
          {/* Architectural Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              marginBottom: 'clamp(1.25rem, 2.5vw, 1.75rem)',
              flexWrap: 'wrap',
            }}
          >
            <Link
              href="/"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.6875rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#6b7280',
                textDecoration: 'none',
              }}
            >
              Home
            </Link>
            <span style={{ fontSize: '0.625rem', color: '#9ca3af' }}>/</span>
            <Link
              href={product.catalogType === 'wet' ? '/wet-goods' : '/dry-goods'}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.6875rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#6b7280',
                textDecoration: 'none',
              }}
            >
              {product.catalogType === 'wet' ? 'Wet Goods' : 'Dry Goods'}
            </Link>
            <span style={{ fontSize: '0.625rem', color: '#9ca3af' }}>/</span>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.6875rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#111827',
                fontWeight: 600,
              }}
            >
              {product.name}
            </span>
          </nav>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(12, 1fr)',
              gap: 'clamp(1.75rem, 4vw, 4rem)',
              alignItems: 'start',
            }}
          >
            {/* Left Column: Big Product Title */}
            <div className="col-span-12 lg:col-span-4" style={{ minWidth: 0 }}>
              <h1
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: 'clamp(2rem, 3.8vw, 3.25rem)',
                  fontWeight: 600,
                  letterSpacing: '-0.025em',
                  color: '#111827',
                  margin: 0,
                  lineHeight: 1.12,
                  overflowWrap: 'break-word',
                  wordBreak: 'break-word',
                }}
              >
                {product.name}
              </h1>

              {product.designer && (
                <span
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.875rem',
                    color: '#6b7280',
                    marginTop: '0.75rem',
                    fontWeight: 400,
                    letterSpacing: '0.02em',
                    overflowWrap: 'break-word',
                  }}
                >
                  Design by {product.designer}
                </span>
              )}
            </div>

            {/* Right Column: Actions Row + Narrative */}
            <div className="col-span-12 lg:col-span-8" style={{ minWidth: 0 }}>
              {/* Top Row: Download Brochure Pill & Social Icons (Only show if at least one link is configured) */}
              {(() => {
                const brochureUrl = product.downloads?.[0]?.fileUrl?.trim();
                const hasBrochure = Boolean(brochureUrl && brochureUrl !== '#' && brochureUrl !== '');

                const socials = [
                  { href: externalUrl(product.socialLinks?.youtube), label: 'YouTube', Icon: YoutubeIcon },
                  { href: externalUrl(product.socialLinks?.instagram), label: 'Instagram', Icon: InstagramIcon },
                ].filter((s) => s.href);

                if (!hasBrochure && socials.length === 0) return null;

                return (
                  <div
                    className="product-detail-actions"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: '0.85rem',
                      marginBottom: '1.5rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    {/* Download Brochure Pill Button */}
                    {hasBrochure && (
                      <a
                        href={brochureUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          padding: '0.55rem 1.35rem',
                          borderRadius: '9999px',
                          border: '1px solid #111827',
                          backgroundColor: 'transparent',
                          color: '#111827',
                          fontFamily: 'var(--font-sans)',
                          fontSize: '0.8125rem',
                          fontWeight: 500,
                          cursor: 'pointer',
                          textDecoration: 'none',
                          transition: 'all 0.2s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#111827';
                          e.currentTarget.style.color = '#ffffff';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                          e.currentTarget.style.color = '#111827';
                        }}
                      >
                        <span>{product.brochureButtonText || 'Download Brochure'}</span>
                        <Download size={13} strokeWidth={2} />
                      </a>
                    )}

                    {socials.length > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        {socials.map(({ href, label, Icon }) => (
                          <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="product-social">
                            <Icon size={14} />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Editorial Narrative Text */}
              <div>
                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: 'clamp(0.9375rem, 1.15vw, 1.0625rem)',
                    lineHeight: 1.75,
                    color: '#374151',
                    fontWeight: 400,
                    margin: 0,
                    textAlign: 'left',
                    overflowWrap: 'break-word',
                  }}
                >
                  {product.editorialStory || product.fullDescription}
                </p>

              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* 3. TECHNICAL SPECIFICATIONS MATRIX */}
          {/* ========================================================= */}
          {product.specifications && product.specifications.length > 0 && (
            <div
              id="technical-specifications"
              className="specs-section-wrapper"
              style={{
                marginTop: 'clamp(1.75rem, 3vw, 2.5rem)',
                paddingTop: 'clamp(1.5rem, 2.5vw, 2.25rem)',
                borderTop: '1px solid #e5e7eb',
              }}
            >
              <div style={{ marginBottom: 'clamp(1.25rem, 2.5vw, 2.25rem)' }}>
                <h2
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: 'clamp(1.35rem, 2.6vw, 2rem)',
                    fontWeight: 600,
                    letterSpacing: '-0.02em',
                    color: '#111827',
                    margin: 0,
                  }}
                >
                  {product.specsHeading || 'Technical Specifications'}
                </h2>
              </div>

              <div
                className="specs-grid-container"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))',
                  gap: '0.75rem',
                }}
              >
                {product.specifications.map((spec: ProductSpecification) => (
                  <div
                    key={spec.id}
                    className="spec-card-item"
                    style={{
                      padding: '1rem 1.25rem',
                      border: '1px solid #e5e7eb',
                      backgroundColor: '#fafafa',
                      borderRadius: '4px',
                      transition: 'border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#111827';
                      e.currentTarget.style.backgroundColor = '#ffffff';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.04)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#e5e7eb';
                      e.currentTarget.style.backgroundColor = '#fafafa';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <span
                      className="spec-card-label"
                      style={{
                        display: 'block',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.625rem',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        color: '#6b7280',
                        letterSpacing: '0.08em',
                        marginBottom: '0.35rem',
                      }}
                    >
                      {spec.label}
                    </span>
                    <span
                      className="spec-card-value"
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontSize: '0.9375rem',
                        fontWeight: 600,
                        color: '#111827',
                        letterSpacing: '-0.01em',
                      }}
                    >
                      {spec.value} {spec.unit && spec.unit}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. UNIQUE PRODUCT PERSPECTIVES PHOTO GRID (FRAMED WITH BALANCED RATIOS) */}
      {/* ========================================================= */}
      {photoRows.length > 0 && (
      <section
        id="product-gallery-grid"
        style={{
          width: '100%',
          backgroundColor: '#ffffff',
          paddingTop: 'clamp(2rem, 3.5vw, 3rem)',
          paddingBottom: 'clamp(2rem, 3.5vw, 3rem)',
          paddingLeft: 'clamp(1rem, 3.5vw, 3.75rem)',
          paddingRight: 'clamp(1rem, 3.5vw, 3.75rem)',
          boxSizing: 'border-box',
        }}
      >
        {/* Gallery Section Header Container - aligns with the photos */}
        <div style={{ maxWidth: '1440px', marginBottom: '2.25rem' }}>
          <span
            style={{
              display: 'inline-block',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.6875rem',
              fontWeight: 600,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: '#6b7280',
              marginBottom: '0.5rem',
            }}
          >
            {product.galleryEyebrow || 'VISUAL PERSPECTIVES & CRAFT'}
          </span>
          <h2
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: 'clamp(1.5rem, 2.8vw, 2rem)',
              fontWeight: 600,
              letterSpacing: '-0.02em',
              color: '#111827',
              margin: 0,
            }}
          >
            {product.galleryHeading || 'Architectural Installation & Detail Gallery'}
          </h2>
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.9375rem',
              color: '#4b5563',
              marginTop: '0.5rem',
              maxWidth: '720px',
              lineHeight: 1.6,
            }}
          >
            {product.galleryDescription || `Photographic portfolio capturing ${product.name}'s optical precision, tactile surface craft, and luminous dialogue within architectural spaces.`}
          </p>
        </div>

        {/* PHOTO GRID: rows built in the admin; each slot has a fixed ratio */}
        <div className="photo-grid-container" style={{ width: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#ffffff', borderRadius: '4px', overflow: 'hidden' }}>
          {photoRows.map((row) => (
            <div key={row.id} className="photo-grid-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)' }}>
              {row.items.map((img, i) => {
                const slot = row.style.slots[i];
                const photo = { url: img.url, alt: img.alt || `${product.name} photo`, caption: img.caption || '' };
                return (
                  <button
                    key={`${img.url}-${i}`}
                    type="button"
                    className="photo-grid-item photo-grid-slot group"
                    onClick={() => setSelectedPhoto(photo)}
                    aria-label={`Enlarge photo: ${photo.alt}`}
                    style={{ gridColumn: `span ${slot.span}`, position: 'relative', aspectRatio: ratioCss(slot.ratio), overflow: 'hidden', border: 'none', padding: 0, backgroundColor: '#f3f4f6', cursor: 'pointer', display: 'block', textAlign: 'left', minWidth: 0 }}
                  >
                    <Image
                      src={photo.url}
                      alt={photo.alt}
                      fill
                      quality={90}
                      sizes={`(max-width: 900px) 100vw, ${Math.ceil((slot.span / 12) * 100)}vw`}
                      style={{ objectFit: 'cover', transition: 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)' }}
                      className="group-hover:scale-105"
                    />
                    {photo.caption && (
                      <span className="soft-tag photo-grid-caption" style={{ position: 'absolute', left: '1rem', bottom: '1rem', maxWidth: 'calc(100% - 5rem)' }}>
                        {photo.caption}
                      </span>
                    )}
                    <span className="photo-grid-zoom-btn">
                      <Maximize2 size={15} />
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </section>
      )}

      {/* ========================================================= */}
      {/* 5. FAMILIAR PRODUCTS (Related Luminaire Families) */}
      {/* ========================================================= */}
      {relatedProducts && relatedProducts.length > 0 && (
        <section
          style={{
            borderTop: '1px solid #e5e7eb',
            paddingTop: 'clamp(2rem, 3vw, 2.75rem)',
            paddingBottom: 'clamp(2rem, 3vw, 2.5rem)',
            paddingLeft: 'clamp(1rem, 3.5vw, 3.75rem)',
            paddingRight: 'clamp(1rem, 3.5vw, 3.75rem)',
            backgroundColor: '#ffffff',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ width: '100%' }}>
            <h3
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 'clamp(1.25rem, 2vw, 1.5rem)',
                fontWeight: 600,
                color: '#111111',
                marginBottom: '1.5rem',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              {product.relatedHeading || 'Related Luminaire Families'}
            </h3>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(12, 1fr)',
                gap: '1.25rem',
              }}
            >
              {relatedProducts.map((rel) => (
                <div
                  key={rel.id}
                  style={{
                    gridColumn: 'span 4',
                  }}
                  className="related-col"
                >
                  <Link
                    href={`/products/${rel.slug}`}
                    style={{
                      display: 'block',
                      position: 'relative',
                      height: '450px',
                      overflow: 'hidden',
                      backgroundColor: '#f3f4f6',
                      borderRadius: '4px',
                      border: '1px solid #e5e7eb',
                      textDecoration: 'none',
                    }}
                    className="mosaic-item group"
                  >
                    <Image
                      src={rel.heroImage.url}
                      alt={rel.name}
                      fill
                      quality={90}
                      sizes="(max-width: 900px) 100vw, 33vw"
                      style={{
                        objectFit: 'cover',
                        transition: 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                      className="group-hover:scale-105"
                    />

                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(180deg, transparent 60%, rgba(0, 0, 0, 0.45) 100%)',
                      }}
                    />

                    <div
                      style={{
                        position: 'absolute',
                        bottom: '1.25rem',
                        left: '1.25rem',
                      }}
                    >
                      <span className="soft-tag">
                        {rel.codeLabel || rel.name}
                      </span>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* 6. LIGHTBOX MODAL FOR UNIQUE PRODUCT PHOTO PREVIEW */}
      {/* ========================================================= */}
      {selectedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedPhoto.alt}
          className="popup-backdrop"
          onClick={() => setSelectedPhoto(null)}
        >
          <figure className="photo-popup" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setSelectedPhoto(null)} aria-label="Close photo preview" autoFocus className="popup-close">
              <X size={18} />
            </button>
            <div className="photo-popup-image">
              <Image src={selectedPhoto.url} alt={selectedPhoto.alt} fill quality={90} sizes="(max-width: 1200px) 100vw, 1200px" style={{ objectFit: 'contain' }} />
            </div>
            {selectedPhoto.caption && (
              <figcaption className="photo-popup-caption">
                <p>{selectedPhoto.caption}</p>
              </figcaption>
            )}
          </figure>
        </div>
      )}
    </div>
  );
};
