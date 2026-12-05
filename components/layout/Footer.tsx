'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { YoutubeIcon, InstagramIcon } from '@/components/ui/Icons';
import { MapPin } from 'lucide-react';
import { BrandConfig, DEFAULT_BRAND } from '@/lib/site-settings-types';
import { BrandMark } from '@/components/layout/BrandMark';
import { mainNavigation } from '@/config/navigation';
import { LEGAL_PAGES } from '@/lib/legal-pages';
import { externalUrl } from '@/lib/external-url';

export const Footer: React.FC<{ brand?: BrandConfig; showProjects?: boolean }> = ({
  brand = DEFAULT_BRAND,
  showProjects = false,
}) => {
  const pathname = usePathname();

  const [contact, setContact] = React.useState({
    phoneNumber: '',
    contactPerson: '',
    inquiryEmail: '',
    studioAddress: 'Kirtee & Associates Architectural Studio',
    companyName: 'Kirtee & Associates Architectural Studio',
    youtubeUrl: '',
    instagramUrl: '',
  });

  const isAdminRoute = /^\/(ad|admin)(\/|$)/.test(pathname || '');

  React.useEffect(() => {
    if (isAdminRoute) return;
    fetch('/api/content?key=contact', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setContact((prev) => ({
            ...prev,
            ...data.data,
          }));
        }
      })
      .catch(() => { });
  }, [isAdminRoute]);

  // Hide public footer on admin panel
  if (isAdminRoute) {
    return null;
  }

  return (
    <footer
      style={{
        backgroundColor: '#ffffff',
        color: '#111827',
        borderTop: '1px solid #e5e7eb',
        paddingTop: 'clamp(4rem, 6vw, 6rem)',
        paddingBottom: '2.5rem',
      }}
    >
      <div className="container">
        {/* Top Row: Brand & Main Navigation */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 'clamp(2rem, 4vw, 3rem)',
            paddingBottom: '1rem',
          }}
        >
          {/* Brand Monogram */}
          <div style={{ maxWidth: '380px' }}>
            <div style={{ marginBottom: '0.4rem' }}>
              <BrandMark brand={brand} variant="footer" light />
            </div>
            {brand.footerHeading && (
              <span
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.6875rem',
                  fontWeight: 500,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: '#6b7280',
                  display: 'block',
                  marginBottom: '1rem',
                }}
              >
                {brand.footerHeading}
              </span>
            )}
            {brand.footerText && (
              <p style={{ fontSize: '0.875rem', lineHeight: 1.6, color: '#4b5563', margin: 0, whiteSpace: 'pre-line' }}>
                {brand.footerText}
              </p>
            )}
          </div>

          {/* Links & Direct Contact */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 'clamp(2rem, 4vw, 3.5rem)' }}>
            <nav
              aria-label="Footer Navigation"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.875rem',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.6875rem',
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: '#9ca3af',
                  marginBottom: '0.25rem',
                }}
              >
                NAVIGATION
              </span>
              {[
                ...mainNavigation(showProjects),
                ...LEGAL_PAGES.map((p) => ({ label: p.label, href: `/${p.slug}` })),
              ].map(({ label, href }) => (
                <Link
                  key={href}
                  href={href}
                  style={{
                    fontFamily: 'var(--font-nav, var(--font-sans))',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.14em',
                    color: '#374151',
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#111827')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#374151')}
                >
                  {label}
                </Link>
              ))}
            </nav>

            {/* Studio Location Info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.6875rem',
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: '#9ca3af',
                  marginBottom: '0.25rem',
                }}
              >
                STUDIO LOCATION
              </span>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.5rem',
                  fontSize: '0.8125rem',
                  color: '#4b5563',
                  marginTop: '0.25rem',
                  maxWidth: '260px',
                  lineHeight: 1.5,
                }}
              >
                <MapPin size={14} style={{ flexShrink: 0, marginTop: '3px', color: '#6b7280' }} />
                <span>{contact.studioAddress || contact.companyName || 'Kirtee & Associates Architectural Studio'}</span>
              </div>

              {/* Social Icons: only YouTube and Instagram, and only when a link is set */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.75rem' }}>
                {[
                  { href: externalUrl(contact.youtubeUrl), label: 'YouTube', Icon: YoutubeIcon },
                  { href: externalUrl(contact.instagramUrl), label: 'Instagram', Icon: InstagramIcon },
                ]
                  .filter((s) => s.href)
                  .map(({ href, label, Icon }) => (
                    <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} style={{ color: '#4b5563' }}>
                      <Icon size={17} />
                    </a>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
