import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { createSignedUpload, storeMedia } from '@/lib/media-storage';

export const dynamic = 'force-dynamic';

/** Larger files go straight from the browser to storage (the server request limit is about 4.5 MB). */
const MAX_BYTES = 25 * 1024 * 1024;
const MAX_SERVER_BYTES = 4 * 1024 * 1024;

const pdfName = (name: string) =>
  `${
    name
      .replace(/\.pdf$/i, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'brochure'
  }-${Date.now()}.pdf`;

const fail = (message: string, status = 400) => NextResponse.json({ success: false, message }, { status });

/**
 * Brochure (PDF) upload.
 *  - JSON {filename, size}: returns a one-time link the browser uploads to directly (Supabase Storage).
 *  - multipart "file": used when storage is local (development), or for small files.
 */
export async function POST(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    if (req.headers.get('content-type')?.includes('application/json')) {
      const body = (await req.json().catch(() => null)) as { filename?: unknown; size?: unknown } | null;
      const filename = typeof body?.filename === 'string' ? body.filename : '';
      const size = typeof body?.size === 'number' ? body.size : 0;
      if (!/\.pdf$/i.test(filename)) return fail('Please choose a PDF file.');
      if (size <= 0 || size > MAX_BYTES) return fail(`The PDF must be smaller than ${MAX_BYTES / 1024 / 1024} MB.`, 413);
      const signed = await createSignedUpload(pdfName(filename));
      return NextResponse.json(signed ? { success: true, mode: 'direct', ...signed } : { success: true, mode: 'server' });
    }

    const file = (await req.formData()).get('file');
    if (!(file instanceof File)) return fail('No file was received.');
    if (file.size > MAX_SERVER_BYTES) return fail('This PDF is too large to upload here (limit 4 MB).', 413);
    const buffer = Buffer.from(await file.arrayBuffer());
    if (buffer.subarray(0, 5).toString('latin1') !== '%PDF-') return fail('This file is not a PDF.');
    const url = await storeMedia(buffer, pdfName(file.name), 'application/pdf');
    return NextResponse.json({ success: true, url });
  } catch (error: unknown) {
    return fail(error instanceof Error ? error.message : 'Upload failed.', 500);
  }
}
