/**
 * Uploads a cropped photo from the admin console. The server stores it as WebP (small files,
 * supported by every modern browser); the website then serves AVIF/WebP at the right size.
 */
export async function uploadImage(blob: Blob, filename: string): Promise<string> {
  const form = new FormData();
  form.append('files', new File([blob], filename, { type: blob.type || 'image/webp' }));
  // High quality here: the photo was already encoded once by the cropper and is resized again on the website
  form.append('quality', '90');
  form.append('maxWidth', '2560');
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
