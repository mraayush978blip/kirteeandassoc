import { siteIconPng } from '@/lib/site-icon';

// 96 and 192: browsers and Google (multiples of 48). 180: iPhone home screen.
const SIZES = ['96', '180', '192'];

export const dynamic = 'force-static';
export const dynamicParams = false;
export const revalidate = 60;

export function generateStaticParams() {
  return SIZES.map((size) => ({ size }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ size: string }> }) {
  const { size } = await params;
  if (!SIZES.includes(size)) return new Response('Not found', { status: 404 });
  const png = await siteIconPng(Number(size));
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
