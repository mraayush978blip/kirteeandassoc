'use client';

import React, { useRef, useState } from 'react';
import { Upload, Trash2, Loader2, FileText } from 'lucide-react';

/** The product brochure: upload a PDF, or paste a link to one. Empty = no button on the website. */
export const BrochureField: React.FC<{ value: string; onChange: (url: string) => void }> = ({ value, onChange }) => {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const upload = async (file: File) => {
    setBusy(true);
    setError('');
    try {
      const start = await fetch('/api/admin/brochure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, size: file.size }),
      }).then((r) => r.json());
      if (!start.success) throw new Error(start.message || 'Upload failed.');

      if (start.mode === 'direct') {
        const put = await fetch(start.uploadUrl, { method: 'PUT', headers: { 'Content-Type': 'application/pdf' }, body: file });
        if (!put.ok) throw new Error('The file could not be stored. Please try again.');
        onChange(start.publicUrl);
      } else {
        const form = new FormData();
        form.append('file', file);
        const done = await fetch('/api/admin/brochure', { method: 'POST', body: form }).then((r) => r.json());
        if (!done.success) throw new Error(done.message || 'Upload failed.');
        onChange(done.url);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const button: React.CSSProperties = {
    display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.5rem 0.9rem', borderRadius: 6,
    border: '1px solid #d1d5db', background: '#fff', color: '#374151', fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer',
  };

  return (
    <div>
      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#374151', marginBottom: '0.35rem' }}>Brochure (PDF)</label>
      <input
        ref={input}
        type="file"
        accept="application/pdf,.pdf"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) upload(file);
        }}
      />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
        <button type="button" disabled={busy} onClick={() => input.current?.click()} style={{ ...button, background: '#111827', color: '#fff', border: 'none' }}>
          {busy ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Upload size={14} />}
          {busy ? 'Uploading…' : value ? 'Replace PDF' : 'Upload PDF'}
        </button>
        {value && (
          <>
            <a href={value} target="_blank" rel="noopener noreferrer" style={{ ...button, textDecoration: 'none' }}>
              <FileText size={14} /> Open current file
            </a>
            <button type="button" onClick={() => onChange('')} style={{ ...button, color: '#b91c1c' }}>
              <Trash2 size={14} /> Remove
            </button>
          </>
        )}
      </div>
      <input
        type="text"
        inputMode="url"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="…or paste a link to the brochure"
        aria-label="Brochure link"
        style={{ width: '100%', marginTop: '0.5rem', padding: '0.5rem 0.75rem', borderRadius: 4, border: '1px solid #d1d5db', fontSize: '0.8125rem' }}
      />
      <span style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.7rem', color: '#6b7280' }}>
        The product page shows a “Download Brochure” button only when a file or link is set here.
      </span>
      {error && <p role="alert" style={{ margin: '0.4rem 0 0', fontSize: '0.8125rem', color: '#b91c1c' }}>{error}</p>}
    </div>
  );
};
