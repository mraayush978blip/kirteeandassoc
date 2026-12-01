'use client';

import React, { useRef, useState } from 'react';
import { Plus, Trash2, Check, X, RefreshCw, AlertTriangle, Loader2, ArrowUp, ArrowDown, LayoutGrid } from 'lucide-react';
import { ImageCropperModal } from './ImageCropperModal';
import { uploadImage } from '@/lib/upload-image';
import { GridRowStyle, MAX_GRID_ROWS, ROW_STYLES, galleryRows, ratioCss, rowStyle } from '@/lib/photo-grid';

export interface GridPhotoItem {
  id: string;
  url: string;
  alt: string;
  tag: string;
  caption: string;
  rowId?: string;
  rowStyle?: string;
}

interface ProductGridBuilderProps {
  initialPhotos?: GridPhotoItem[];
  productName?: string;
  onSave: (photos: GridPhotoItem[]) => void;
  onCancel: () => void;
}

interface Slot {
  id: string;
  url: string;
  alt: string;
  caption: string;
  /** Shape the photo was cropped to */
  ratio: string;
}

interface Row {
  id: string;
  styleId: string;
  slots: Slot[];
}

const newId = (p: string) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
const emptySlot = (ratio: string): Slot => ({ id: newId('grid'), url: '', alt: '', caption: '', ratio });
const styleOf = (row: Row) => rowStyle(row.styleId) as GridRowStyle;

/** Rebuilds a row in another style, keeping photos whose shape still fits. */
function restyle(row: Row, style: GridRowStyle): { row: Row; lost: number } {
  const pool = row.slots.filter((s) => s.url);
  const slots = style.slots.map((spec) => {
    const i = pool.findIndex((s) => s.ratio === spec.ratio);
    return i >= 0 ? pool.splice(i, 1)[0] : emptySlot(spec.ratio);
  });
  return { row: { ...row, styleId: style.id, slots }, lost: pool.length };
}

/** Small picture of a row style, drawn from the same data the website uses. */
const MiniRow: React.FC<{ style: GridRowStyle }> = ({ style }) => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', width: '100%' }}>
    {style.slots.map((s, i) => (
      <div key={i} style={{ gridColumn: `span ${s.span}`, aspectRatio: ratioCss(s.ratio), backgroundColor: '#9ca3af', border: '1px solid #fff', boxSizing: 'border-box' }} />
    ))}
  </div>
);

export const ProductGridBuilder: React.FC<ProductGridBuilderProps> = ({ initialPhotos = [], productName = 'Product', onSave, onCancel }) => {
  const [rows, setRows] = useState<Row[]>(() =>
    galleryRows(initialPhotos).map((r) => ({
      id: r.id,
      styleId: r.style.id,
      slots: r.style.slots.map((spec, i) => {
        const p = r.items[i];
        return p ? { id: p.id || newId('grid'), url: p.url, alt: p.alt || '', caption: p.caption || '', ratio: spec.ratio } : emptySlot(spec.ratio);
      }),
    }))
  );
  /** null = closed, 'new' = adding a row, otherwise the id of the row being changed */
  const [picker, setPicker] = useState<string | null>(initialPhotos.length === 0 ? 'new' : null);
  const [confirmStyle, setConfirmStyle] = useState<{ rowId: string; styleId: string; lost: number } | null>(null);
  const [showIncomplete, setShowIncomplete] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'info' | 'error'; text: string } | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);
  const [crop, setCrop] = useState<{ rowId: string; index: number; file: File } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const target = useRef<{ rowId: string; index: number }>({ rowId: '', index: 0 });
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const totalSlots = rows.reduce((n, r) => n + r.slots.length, 0);
  const filled = rows.reduce((n, r) => n + r.slots.filter((s) => s.url).length, 0);
  const incomplete = rows.map((r, i) => ({ row: r, number: i + 1, empty: r.slots.filter((s) => !s.url).length })).filter((r) => r.empty > 0);

  const patchSlot = (rowId: string, index: number, patch: Partial<Slot>) =>
    setRows((prev) => prev.map((r) => (r.id !== rowId ? r : { ...r, slots: r.slots.map((s, i) => (i === index ? { ...s, ...patch } : s)) })));

  const move = (index: number, by: -1 | 1) =>
    setRows((prev) => {
      const next = [...prev];
      const to = index + by;
      if (to < 0 || to >= next.length) return prev;
      [next[index], next[to]] = [next[to], next[index]];
      return next;
    });

  const removeRow = (row: Row, number: number) => {
    const n = row.slots.filter((s) => s.url).length;
    if (n > 0 && !window.confirm(`Delete row ${number} and its ${n} photo${n > 1 ? 's' : ''}?`)) return;
    setRows((prev) => prev.filter((r) => r.id !== row.id));
  };

  const applyStyle = (rowId: string, styleId: string) => {
    setRows((prev) => prev.map((r) => (r.id === rowId ? restyle(r, rowStyle(styleId) as GridRowStyle).row : r)));
    setConfirmStyle(null);
    setPicker(null);
    setNotice(null);
  };

  const chooseStyle = (styleId: string) => {
    const style = rowStyle(styleId) as GridRowStyle;
    if (picker === 'new') {
      const id = newId('row');
      setRows((prev) => [...prev, { id, styleId, slots: style.slots.map((s) => emptySlot(s.ratio)) }]);
      setPicker(null);
      setTimeout(() => rowRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
      return;
    }
    const row = rows.find((r) => r.id === picker);
    if (!row) return;
    const { lost } = restyle(row, style);
    if (lost > 0) setConfirmStyle({ rowId: row.id, styleId, lost });
    else applyStyle(row.id, styleId);
  };

  const pickFile = (rowId: string, index: number) => {
    target.current = { rowId, index };
    fileInput.current?.click();
  };

  const onFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setNotice({ tone: 'error', text: 'Please choose an image file (JPG, PNG or WebP).' });
      return;
    }
    setNotice(null);
    setCrop({ ...target.current, file });
  };

  const onCropped = async (rowId: string, index: number, result: { blob: Blob; filename: string }) => {
    const row = rows.find((r) => r.id === rowId);
    if (!row) return;
    const ratio = styleOf(row).slots[index].ratio;
    setUploading(`${rowId}:${index}`);
    try {
      const url = await uploadImage(result.blob, result.filename);
      patchSlot(rowId, index, { url, ratio, alt: row.slots[index].alt || `${productName} photo` });
      setNotice(null);
    } catch (err) {
      setNotice({ tone: 'error', text: err instanceof Error ? err.message : 'Upload failed. Please try again.' });
    } finally {
      setUploading(null);
    }
  };

  const finish = (list: Row[]) => {
    let n = 0;
    onSave(
      list.flatMap((r) =>
        r.slots
          .filter((s) => s.url)
          .map((s) => {
            n += 1;
            return { id: s.id, url: s.url, alt: s.alt || `${productName} photo ${n}`, tag: '', caption: s.caption, rowId: r.id, rowStyle: r.styleId };
          })
      )
    );
  };

  const handleSave = () => {
    if (incomplete.length > 0) setShowIncomplete(true);
    else finish(rows);
  };

  const goToRow = (rowId: string, openPicker = false) => {
    setShowIncomplete(false);
    if (openPicker) setPicker(rowId);
    setTimeout(() => rowRefs.current[rowId]?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
  };

  const btn = (primary = false): React.CSSProperties => ({
    padding: '0.55rem 1.1rem',
    borderRadius: 6,
    border: primary ? 'none' : '1px solid #d1d5db',
    backgroundColor: primary ? '#111827' : '#fff',
    color: primary ? '#fff' : '#374151',
    fontSize: '0.8125rem',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
  });
  const small: React.CSSProperties = { ...btn(), padding: '0.35rem 0.6rem', fontSize: 12 };

  const stylePicker = (
    <div style={{ border: '1px solid #bfdbfe', backgroundColor: '#eff6ff', borderRadius: 8, padding: '1rem', marginBottom: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
        <strong style={{ fontSize: '0.875rem', color: '#1e3a8a' }}>
          {picker === 'new' ? 'Choose a layout for the new row' : 'Choose a new layout for this row'}
        </strong>
        <button type="button" style={small} onClick={() => setPicker(null)}>
          <X size={13} /> Close
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.6rem', alignItems: 'stretch' }}>
        {ROW_STYLES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => chooseStyle(s.id)}
            style={{ padding: '0.5rem', borderRadius: 6, border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.4rem' }}
          >
            <MiniRow style={s} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#111827' }}>
              {s.name} · {s.slots.length} photo{s.slots.length > 1 ? 's' : ''}
            </span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div style={{ backgroundColor: '#fff', borderRadius: 8, border: '1px solid #e5e7eb', overflow: 'hidden', boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}>
      <div style={{ padding: '1.1rem 1.5rem', borderBottom: '1px solid #e5e7eb', backgroundColor: '#fafafa', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <span style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.1em', color: '#6b7280', textTransform: 'uppercase' }}>Product page photos</span>
          <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600, color: '#111827' }}>Photo grid for {productName}</h3>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button type="button" onClick={onCancel} style={btn()}>
            <X size={15} /> Cancel
          </button>
          <button type="button" onClick={handleSave} style={btn(true)}>
            <Check size={15} /> Save photos
          </button>
        </div>
      </div>

      <div style={{ padding: 'clamp(1rem, 2.5vw, 1.75rem)' }}>
        <p style={{ margin: '0 0 1rem', fontSize: '0.875rem', color: '#374151', lineHeight: 1.6 }}>
          Build the grid <strong>row by row</strong>. Each row can have a different layout (big, tall, slim, two, three or four photos). The rows below are exactly
          how the website will look on a computer. On phones, photos show one below another.
        </p>

        {notice && (
          <div
            role={notice.tone === 'error' ? 'alert' : 'status'}
            style={{ marginBottom: '0.9rem', padding: '0.7rem 0.9rem', borderRadius: 6, fontSize: '0.8125rem', backgroundColor: notice.tone === 'error' ? '#fef2f2' : '#eff6ff', border: `1px solid ${notice.tone === 'error' ? '#fecaca' : '#bfdbfe'}`, color: notice.tone === 'error' ? '#991b1b' : '#1e3a8a' }}
          >
            {notice.text}
          </div>
        )}

        <input ref={fileInput} type="file" accept="image/*" onChange={onFilePicked} style={{ display: 'none' }} />

        {rows.map((row, rowIndex) => {
          const style = styleOf(row);
          return (
            <div key={row.id} ref={(el) => { rowRefs.current[row.id] = el; }} style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#111827' }}>
                  Row {rowIndex + 1} · {style.name}
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                  <button type="button" style={small} disabled={rowIndex === 0} onClick={() => move(rowIndex, -1)} aria-label={`Move row ${rowIndex + 1} up`}>
                    <ArrowUp size={13} />
                  </button>
                  <button type="button" style={small} disabled={rowIndex === rows.length - 1} onClick={() => move(rowIndex, 1)} aria-label={`Move row ${rowIndex + 1} down`}>
                    <ArrowDown size={13} />
                  </button>
                  <button type="button" style={small} onClick={() => setPicker(row.id)}>
                    <LayoutGrid size={13} /> Change layout
                  </button>
                  <button type="button" style={{ ...small, color: '#b91c1c' }} onClick={() => removeRow(row, rowIndex + 1)}>
                    <Trash2 size={13} /> Delete row
                  </button>
                </div>
              </div>

              {picker === row.id && stylePicker}
              {confirmStyle?.rowId === row.id && (
                <div role="alertdialog" style={{ border: '1px solid #fcd34d', backgroundColor: '#fffbeb', borderRadius: 8, padding: '0.9rem', marginBottom: '0.6rem' }}>
                  <p style={{ margin: '0 0 0.6rem', fontSize: '0.875rem', color: '#78350f' }}>
                    <AlertTriangle size={15} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                    The new layout has different shapes. {confirmStyle.lost} photo(s) in this row will be removed and must be added again.
                  </p>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button type="button" style={btn(true)} onClick={() => applyStyle(row.id, confirmStyle.styleId)}>Yes, change layout</button>
                    <button type="button" style={btn()} onClick={() => setConfirmStyle(null)}>Keep current layout</button>
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', backgroundColor: '#0A0A09', borderRadius: 4, overflow: 'hidden' }}>
                {row.slots.map((s, i) => {
                  const spec = style.slots[i];
                  const busy = uploading === `${row.id}:${i}`;
                  return (
                    <div
                      key={s.id}
                      className="grid-builder-slot"
                      style={{ gridColumn: `span ${spec.span}`, aspectRatio: ratioCss(spec.ratio), position: 'relative', backgroundColor: s.url ? '#151514' : '#f3f4f6', border: s.url ? 'none' : '1px dashed #9ca3af', boxSizing: 'border-box', overflow: 'hidden', minWidth: 0 }}
                    >
                      {s.url ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={s.url} alt={s.alt} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                          <div style={{ position: 'absolute', right: 6, bottom: 6, left: 6, display: 'flex', gap: 6, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                            <button type="button" onClick={() => pickFile(row.id, i)} aria-label={`Replace photo ${i + 1} of row ${rowIndex + 1}`} style={small}>
                              <RefreshCw size={13} /> Replace
                            </button>
                            <button type="button" onClick={() => patchSlot(row.id, i, { url: '', alt: '', caption: '' })} aria-label={`Remove photo ${i + 1} of row ${rowIndex + 1}`} style={{ ...small, color: '#b91c1c' }}>
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => pickFile(row.id, i)}
                          disabled={busy}
                          aria-label={`Add photo ${i + 1} to row ${rowIndex + 1}`}
                          style={{ position: 'absolute', inset: 0, width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: '#374151', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, padding: 4 }}
                        >
                          {busy ? <Loader2 size={22} style={{ animation: 'spin 1s linear infinite' }} /> : <Plus size={22} />}
                          <span style={{ fontSize: '0.8125rem', fontWeight: 700 }}>{busy ? 'Uploading…' : 'Add photo'}</span>
                          <span style={{ fontSize: '0.6875rem', color: '#6b7280' }}>shape {spec.ratio}</span>
                        </button>
                      )}
                      {busy && s.url && (
                        <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,.5)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Uploading…</div>
                      )}
                    </div>
                  );
                })}
              </div>

              {row.slots.some((s) => s.url) && (
                <details style={{ marginTop: '0.4rem' }}>
                  <summary style={{ fontSize: '0.75rem', color: '#6b7280', cursor: 'pointer' }}>Captions for this row (optional)</summary>
                  <div style={{ display: 'grid', gap: '0.4rem', marginTop: '0.5rem' }}>
                    {row.slots.map((s, i) =>
                      s.url ? (
                        <div key={s.id} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.4rem' }}>
                          <input value={s.caption} onChange={(e) => patchSlot(row.id, i, { caption: e.target.value })} placeholder={`Photo ${i + 1} caption (shown on the photo)`} aria-label={`Caption for photo ${i + 1} of row ${rowIndex + 1}`} maxLength={160} style={{ padding: '0.45rem 0.6rem', border: '1px solid #d1d5db', borderRadius: 4, fontSize: '0.8125rem' }} />
                          <input value={s.alt} onChange={(e) => patchSlot(row.id, i, { alt: e.target.value })} placeholder="Short description (for Google)" aria-label={`Description for photo ${i + 1} of row ${rowIndex + 1}`} maxLength={160} style={{ padding: '0.45rem 0.6rem', border: '1px solid #d1d5db', borderRadius: 4, fontSize: '0.8125rem' }} />
                        </div>
                      ) : null
                    )}
                  </div>
                </details>
              )}
            </div>
          );
        })}

        {picker === 'new' && stylePicker}

        {rows.length < MAX_GRID_ROWS && picker !== 'new' && (
          <button type="button" onClick={() => setPicker('new')} style={{ ...btn(true), width: '100%', justifyContent: 'center', padding: '0.8rem' }}>
            <Plus size={16} /> Add a row
          </button>
        )}

        <p style={{ margin: '0.75rem 0 0', fontSize: '0.8125rem', color: '#4b5563' }}>
          {rows.length === 0 ? 'No photos yet. The gallery is hidden on the website until you add a row.' : `${filled} of ${totalSlots} photos added in ${rows.length} row${rows.length > 1 ? 's' : ''}.`}
        </p>
      </div>

      {showIncomplete && incomplete.length > 0 && (
        <div role="alertdialog" aria-modal="true" className="admin-modal-overlay">
          <div className="admin-modal-container" style={{ maxWidth: 520 }}>
            <div style={{ padding: '1.5rem', overflowY: 'auto' }}>
              <h3 style={{ margin: '0 0 0.6rem', fontSize: '1.1rem', color: '#111827' }}>
                <AlertTriangle size={18} style={{ verticalAlign: '-3px', marginRight: 6, color: '#d97706' }} />
                Your grid is not complete
              </h3>
              <p style={{ margin: '0 0 1rem', fontSize: '0.9rem', color: '#374151', lineHeight: 1.6 }}>
                We will not fill empty boxes with random pictures. For each row below, add the missing photos, choose a layout with fewer photos, or delete the row.
              </p>
              <div style={{ display: 'grid', gap: '0.6rem' }}>
                {incomplete.map(({ row, number, empty }) => (
                  <div key={row.id} style={{ border: '1px solid #e5e7eb', borderRadius: 6, padding: '0.7rem' }}>
                    <p style={{ margin: '0 0 0.5rem', fontSize: '0.875rem', fontWeight: 600, color: '#111827' }}>
                      Row {number}: {row.slots.length - empty} of {row.slots.length} photos added
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      <button type="button" style={{ ...btn(true), padding: '0.4rem 0.7rem' }} onClick={() => goToRow(row.id)}>
                        Add {empty} photo{empty > 1 ? 's' : ''}
                      </button>
                      <button type="button" style={{ ...btn(), padding: '0.4rem 0.7rem' }} onClick={() => goToRow(row.id, true)}>
                        Change layout
                      </button>
                      <button type="button" style={{ ...btn(), padding: '0.4rem 0.7rem', color: '#b91c1c' }} onClick={() => removeRow(row, number)}>
                        Delete row
                      </button>
                    </div>
                  </div>
                ))}
                <button type="button" onClick={() => setShowIncomplete(false)} style={{ ...btn(), justifyContent: 'center', border: 'none', color: '#6b7280' }}>
                  Go back
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {crop && rows.some((r) => r.id === crop.rowId) && (
        <ImageCropperModal
          isOpen
          imageUrl={null}
          imageFile={crop.file}
          aspectRatioPreset={styleOf(rows.find((r) => r.id === crop.rowId) as Row).slots[crop.index].ratio}
          purpose={`Row ${rows.findIndex((r) => r.id === crop.rowId) + 1}, photo ${crop.index + 1}`}
          title="Crop photo to fit the box"
          onClose={() => setCrop(null)}
          onCropComplete={(r) => onCropped(crop.rowId, crop.index, r)}
        />
      )}
    </div>
  );
};
