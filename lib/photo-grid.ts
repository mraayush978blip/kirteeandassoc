/**
 * Product photo-grid layouts.
 *
 * ONE source of truth used by BOTH the admin builder and the public product page, so what the
 * admin crops is exactly what visitors see. A gallery is a list of ROWS; the admin picks a row
 * style for each one and can mix them freely. Every slot has a fixed crop ratio, chosen so that
 * all photos in one row end up the same height: nothing is stretched or zoomed on the website.
 */

export interface GridSlotSpec {
  /** Columns out of 12 on desktop. */
  span: number;
  ratio: string;
}

export interface GridRowStyle {
  id: string;
  name: string;
  slots: GridSlotSpec[];
}

const slot = (span: number, ratio: string): GridSlotSpec => ({ span, ratio });

export const ROW_STYLES: GridRowStyle[] = [
  { id: 'full', name: 'One big', slots: [slot(12, '16:9')] },
  { id: 'panorama', name: 'Panorama', slots: [slot(12, '21:9')] },
  { id: 'two-wide', name: 'Two wide', slots: [slot(6, '3:2'), slot(6, '3:2')] },
  { id: 'two-square', name: 'Two square', slots: [slot(6, '1:1'), slot(6, '1:1')] },
  { id: 'two-tall', name: 'Two tall', slots: [slot(6, '4:5'), slot(6, '4:5')] },
  { id: 'big-left', name: 'Big + tall', slots: [slot(8, '4:3'), slot(4, '2:3')] },
  { id: 'big-right', name: 'Tall + big', slots: [slot(4, '2:3'), slot(8, '4:3')] },
  { id: 'wide-narrow', name: 'Wide + slim', slots: [slot(9, '3:2'), slot(3, '1:2')] },
  { id: 'narrow-wide', name: 'Slim + wide', slots: [slot(3, '1:2'), slot(9, '3:2')] },
  { id: 'three', name: 'Three', slots: [slot(4, '4:3'), slot(4, '4:3'), slot(4, '4:3')] },
  { id: 'three-tall', name: 'Three tall', slots: [slot(4, '2:3'), slot(4, '2:3'), slot(4, '2:3')] },
  { id: 'half-two', name: 'Wide + two tall', slots: [slot(6, '3:2'), slot(3, '3:4'), slot(3, '3:4')] },
  { id: 'two-half', name: 'Two tall + wide', slots: [slot(3, '3:4'), slot(3, '3:4'), slot(6, '3:2')] },
  { id: 'center', name: 'Big in middle', slots: [slot(3, '3:4'), slot(6, '3:2'), slot(3, '3:4')] },
  { id: 'four-tall', name: 'Four tall', slots: [slot(3, '3:4'), slot(3, '3:4'), slot(3, '3:4'), slot(3, '3:4')] },
];

export const MAX_GRID_ROWS = 12;
/** Upper bound of photos in one gallery (12 rows of 4). */
export const MAX_GRID_PHOTOS = MAX_GRID_ROWS * 4;

export function rowStyle(id: string | undefined): GridRowStyle | undefined {
  return ROW_STYLES.find((s) => s.id === id);
}

/** Galleries saved before row styles existed: the old layout depended only on the photo count. */
const LEGACY_ROWS: Record<number, string[]> = {
  1: ['full'],
  2: ['two-wide'],
  3: ['three'],
  4: ['two-wide', 'two-wide'],
  5: ['two-wide', 'three'],
  6: ['three', 'three'],
};

export interface GridRow<T> {
  id: string;
  style: GridRowStyle;
  items: T[];
}

/** Groups saved gallery photos back into rows. */
export function galleryRows<T extends { url?: string; rowId?: string; rowStyle?: string }>(gallery: T[]): GridRow<T>[] {
  const photos = (gallery || []).filter((p) => p && p.url).slice(0, MAX_GRID_PHOTOS);
  if (photos.length === 0) return [];

  if (photos.every((p) => p.rowId && rowStyle(p.rowStyle))) {
    const rows: GridRow<T>[] = [];
    for (const p of photos) {
      const last = rows[rows.length - 1];
      if (last && last.id === p.rowId && last.items.length < last.style.slots.length) last.items.push(p);
      else rows.push({ id: p.rowId as string, style: rowStyle(p.rowStyle) as GridRowStyle, items: [p] });
    }
    return rows;
  }

  const rows: GridRow<T>[] = [];
  let rest = photos;
  while (rest.length > 0) {
    const take = Math.min(6, rest.length);
    let offset = 0;
    for (const styleId of LEGACY_ROWS[take]) {
      const style = rowStyle(styleId) as GridRowStyle;
      rows.push({ id: `row-${rows.length + 1}`, style, items: rest.slice(offset, offset + style.slots.length) });
      offset += style.slots.length;
    }
    rest = rest.slice(take);
  }
  return rows;
}

/** "3:2" -> 1.5 */
export function ratioValue(ratio: string): number {
  const [w, h] = ratio.split(':').map(Number);
  return w > 0 && h > 0 ? w / h : 16 / 9;
}

/** CSS aspect-ratio value, e.g. "3 / 2" */
export function ratioCss(ratio: string): string {
  return ratio.replace(':', ' / ');
}
