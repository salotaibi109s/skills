import { ImageResponse } from 'next/og';
import { getSalonBySlug, isUploadedLogo } from '@/lib/db';
import { getLogo } from '@/lib/logo';

export const dynamic = 'force-dynamic';

/**
 * App icon in the salon's color. Uses the first Latin letter of the slug
 * because the built-in image font has no Arabic glyphs. If the salon uploaded
 * a logo, the icon shows the logo instead.
 */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await getSalonBySlug(slug);
  if (!s) return new Response('Not found', { status: 404 });
  const size = Math.min(1024, Math.max(64, Number(new URL(req.url).searchParams.get('size')) || 180));
  // The icon renderer needs an absolute URL or inline data, so an uploaded logo goes in as a data URI.
  let src = s.logo_url;
  if (isUploadedLogo(src)) {
    const logo = await getLogo(s.id);
    src = logo ? `data:${logo.mime};base64,${logo.data.toString('base64')}` : null;
  }
  return new ImageResponse(
    src ? (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#fff' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={size} height={size} style={{ objectFit: 'contain' }} alt="" />
      </div>
    ) : (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: s.color, color: '#fff', fontSize: size * 0.55, fontWeight: 700 }}>
        {s.slug.charAt(0).toUpperCase()}
      </div>
    ),
    { width: size, height: size }
  );
}
