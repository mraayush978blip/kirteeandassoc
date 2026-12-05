import React from 'react';
import fs from 'fs/promises';
import path from 'path';
import sharp from 'sharp';
import { ImageResponse } from 'next/og';
import { getBrand } from '@/lib/site-settings';

/** Reads the uploaded icon: a file in /public (local development) or an https address (storage). */
async function readSource(url: string): Promise<Buffer> {
  if (url.startsWith('https://')) {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`icon download failed (${res.status})`);
    return Buffer.from(await res.arrayBuffer());
  }
  const root = path.join(process.cwd(), 'public');
  const file = path.join(root, url);
  if (!file.startsWith(root + path.sep)) throw new Error('invalid icon path');
  return fs.readFile(file);
}

/**
 * A square PNG of the site's icon, as search engines and browsers expect. A photo that is not
 * square is fitted inside (never cut). Without an upload: the brand's first letter.
 */
export async function siteIconPng(size: number): Promise<Buffer> {
  const brand = await getBrand();
  if (brand.faviconUrl) {
    try {
      return await sharp(await readSource(brand.faviconUrl))
        .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();
    } catch (error) {
      console.warn('[Site Icon]', error instanceof Error ? error.message : error);
    }
  }
  const letter = brand.brandName.trim().charAt(0).toUpperCase();
  const image = new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#111827', color: '#ffffff', fontSize: size * 0.65 }}>
        {letter}
      </div>
    ),
    { width: size, height: size }
  );
  return Buffer.from(await image.arrayBuffer());
}

/** Wraps one PNG in the .ico container. */
export function pngToIco(png: Buffer, size: number): Buffer {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // one image
  header.writeUInt8(size, 6);
  header.writeUInt8(size, 7);
  header.writeUInt16LE(1, 10); // colour planes
  header.writeUInt16LE(32, 12); // bits per pixel
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(22, 18); // image starts after the header
  return Buffer.concat([header, png]);
}
