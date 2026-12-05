import { pngToIco, siteIconPng } from '@/lib/site-icon';

export const dynamic = 'force-static';
export const revalidate = 60;

export async function GET() {
  const ico = pngToIco(await siteIconPng(48), 48);
  return new Response(new Uint8Array(ico), { headers: { 'Content-Type': 'image/x-icon' } });
}
