/**
 * Uploads a cropped photo from the admin console. The server stores it as WebP (small files,
 * supported by every modern browser); the website then serves AVIF/WebP at the right size.
 */
export async function uploadImage(blob: Blob, filename: string): Promise<string> {
  const form = new FormData();
  form.append('files', new File([blob], filename, { type: blob.type || 'image/webp' }));
  // The cropper already encoded the photo once, at high quality. "keep" = store it as it is, so the
  // photo is compressed only once (a second compression is what made photos look soft).
  form.append('keep', '1');
  form.append('quality', '92');
  form.append('maxWidth', '3200');
  const res = await fetch('/api/admin/compress', { method: 'POST', body: form });
  const data = await res.json().catch(() => ({}));
  const url = data?.files?.[0]?.url;
  if (!res.ok || !data?.success || !url) {
    throw new Error(
      res.status === 413 ? 'This photo is too large to upload. Please choose a smaller file.' : data?.message || data?.error || 'Upload failed. Please try again.'
    );
  }
  return url;
}
