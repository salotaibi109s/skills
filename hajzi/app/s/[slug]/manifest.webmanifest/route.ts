import { getSalonBySlug } from '@/lib/db';

export const dynamic = 'force-dynamic';

/** Per-salon PWA manifest: "Add to Home Screen" installs the salon's own app. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await getSalonBySlug(slug);
  if (!s) return new Response('Not found', { status: 404 });
  const manifest = {
    name: s.name,
    short_name: s.name.replace(/^(صالون|مشغل)\s+/, '').slice(0, 12),
    start_url: `/s/${s.slug}`,
    scope: `/s/${s.slug}`,
    display: 'standalone',
    dir: 'rtl',
    lang: 'ar',
    background_color: '#ffffff',
    theme_color: s.color,
    icons: [
      { src: `/s/${s.slug}/icon?size=192`, sizes: '192x192', type: 'image/png' },
      { src: `/s/${s.slug}/icon?size=512`, sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    ],
  };
  return new Response(JSON.stringify(manifest), { headers: { 'Content-Type': 'application/manifest+json' } });
}
