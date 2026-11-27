import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';

const SECTIONS = [
  { href: '/dry-goods', title: 'Dry Goods', text: 'Indoor lighting' },
  { href: '/wet-goods', title: 'Wet Goods', text: 'Outdoor and wet-area lighting' },
  { href: '/contact', title: 'Contact', text: 'Talk to our team' },
];

export default function NotFound() {
  return (
    <div
      style={{
        flexGrow: 1,
        display: 'flex',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        color: '#111827',
        paddingTop: 'calc(var(--header-height) + clamp(2.5rem, 7vw, 5rem))',
        paddingBottom: 'clamp(3rem, 8vw, 6rem)',
      }}
    >
      <div className="container" style={{ maxWidth: '960px', textAlign: 'center' }}>
        <p
          aria-hidden="true"
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 'clamp(5rem, 22vw, 11rem)',
            lineHeight: 1,
            color: '#e5e7eb',
            margin: 0,
          }}
        >
          404
        </p>

        <h1
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 'clamp(1.75rem, 4.5vw, 2.75rem)',
            lineHeight: 1.15,
            margin: '0.5rem 0 0.9rem',
            color: '#111827',
          }}
        >
          Page not found
        </h1>

        <p style={{ maxWidth: '480px', margin: '0 auto 2rem', color: '#4b5563', lineHeight: 1.7 }}>
          The page you are looking for does not exist or has been moved.
        </p>

        <Link href="/" className="btn" style={{ backgroundColor: '#111827', color: '#ffffff' }}>
          <ArrowLeft size={16} />
          <span>Back to home</span>
        </Link>

        <nav
          aria-label="Popular pages"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
            gap: '1rem',
            marginTop: 'clamp(2.5rem, 6vw, 4rem)',
            textAlign: 'left',
          }}
        >
          {SECTIONS.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                padding: '1.1rem 1.25rem',
                border: '1px solid #e5e7eb',
                borderRadius: '4px',
                textDecoration: 'none',
                color: '#111827',
              }}
            >
              <span>
                <span style={{ display: 'block', fontWeight: 600 }}>{s.title}</span>
                <span style={{ display: 'block', fontSize: '0.8125rem', color: '#6b7280' }}>{s.text}</span>
              </span>
              <ArrowRight size={16} />
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
