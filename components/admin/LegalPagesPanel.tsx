'use client';

import React, { useEffect, useState } from 'react';
import { Check, ExternalLink } from 'lucide-react';
import { LEGAL_PAGES, LEGAL_CONTENT_MAX, LEGAL_TITLE_MAX, LegalPageContent, LegalPageKey } from '@/lib/legal-pages';

interface Props {
  showToast: (text: string, type?: 'success' | 'error') => void;
}

const field: React.CSSProperties = {
  width: '100%',
  padding: '0.6rem 0.75rem',
  border: '1px solid #d1d5db',
  borderRadius: 6,
  fontSize: '0.875rem',
  backgroundColor: '#fff',
  color: '#111827',
  fontFamily: 'var(--font-sans)',
};

const PageEditor: React.FC<Props & { pageKey: LegalPageKey; slug: string; label: string }> = ({ pageKey, slug, label, showToast }) => {
  const [page, setPage] = useState<LegalPageContent | null>(null);
  const [saved, setSaved] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch(`/api/admin/content?key=${pageKey}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (!d.success) throw new Error();
        setPage(d.data);
        setSaved(JSON.stringify(d.data));
      })
      .catch(() => setFailed(true));
  }, [pageKey]);

  if (failed) return <p style={{ color: '#b91c1c', fontSize: '0.875rem' }}>Could not load the {label} page. Please refresh.</p>;
  if (!page) return <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>Loading {label}…</p>;

  const dirty = JSON.stringify(page) !== saved;

  const save = async () => {
    setBusy(true);
    try {
      const res = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: pageKey, value: page }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setSaved(JSON.stringify(page));
      showToast(`${label} page saved.`);
    } catch (err) {
      showToast(err instanceof Error && err.message ? err.message : 'Could not save. Please try again.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
        <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: '#111827' }}>{label}</h2>
        <a href={`/${slug}`} target="_blank" rel="noreferrer" style={{ fontSize: '0.8125rem', color: '#374151', display: 'inline-flex', gap: '0.3rem', alignItems: 'center' }}>
          View page <ExternalLink size={12} />
        </a>
      </div>
      <label htmlFor={`${pageKey}-title`} style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#374151', marginBottom: '0.3rem' }}>
        Page heading
      </label>
      <input id={`${pageKey}-title`} value={page.title} maxLength={LEGAL_TITLE_MAX} onChange={(e) => setPage({ ...page, title: e.target.value })} style={field} />
      <label htmlFor={`${pageKey}-content`} style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#374151', margin: '0.9rem 0 0.3rem' }}>
        Page text
      </label>
      <textarea
        id={`${pageKey}-content`}
        rows={14}
        value={page.content}
        maxLength={LEGAL_CONTENT_MAX}
        onChange={(e) => setPage({ ...page, content: e.target.value })}
        placeholder={'Write or paste your text here.\n\n# A heading\nA paragraph.\n\n- A bullet point'}
        style={{ ...field, lineHeight: 1.6, resize: 'vertical' }}
      />
      <p style={{ margin: '0.35rem 0 0.9rem', fontSize: '0.75rem', color: '#6b7280', lineHeight: 1.5 }}>
        You can paste text directly. Empty line = new paragraph. <strong># </strong>or <strong>## </strong>at the start of a line = heading, <strong>- </strong>= bullet point, <strong>**word**</strong> = bold.
      </p>
      <button
        type="button"
        onClick={save}
        disabled={busy || !dirty}
        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.6rem 1.3rem', borderRadius: 6, border: 'none', background: dirty ? '#111827' : '#9ca3af', color: '#fff', fontSize: '0.875rem', fontWeight: 600, cursor: busy || !dirty ? 'not-allowed' : 'pointer' }}
      >
        <Check size={14} /> {busy ? 'Saving…' : 'Save page'}
      </button>
      {dirty && <span style={{ marginLeft: '0.75rem', fontSize: '0.8125rem', color: '#b45309' }}>Unsaved changes</span>}
    </section>
  );
};

export const LegalPagesPanel: React.FC<Props> = ({ showToast }) => (
  <div style={{ maxWidth: 860, margin: '0 auto' }}>
    <h1 style={{ fontSize: '1.75rem', fontWeight: 600, color: '#111827', margin: '0 0 0.5rem' }}>Warranty &amp; Terms</h1>
    <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0 0 1.5rem' }}>
      These two pages are linked at the bottom of every page of the website.
    </p>
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      {LEGAL_PAGES.map((p) => (
        <PageEditor key={p.key} pageKey={p.key} slug={p.slug} label={p.label} showToast={showToast} />
      ))}
    </div>
  </div>
);
