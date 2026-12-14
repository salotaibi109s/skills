import { getSalonBySlug } from '@/lib/db';
import { getMedia } from '@/lib/media';

export const dynamic = 'force-dynamic';

/** /s/<slug>/media/cover or /s/<slug>/media/svc-<id>, with ?size=thumb for the small version. */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string; key: string }> }) {
  const { slug, key } = await params;
  const salon = await getSalonBySlug(slug);
  const thumb = new URL(req.url).searchParams.get('size') === 'thumb';
  const m = key.match(/^svc-(\d+)$/);
  const media = !salon
    ? undefined
    : key === 'cover'
      ? await getMedia('cover', salon.id, salon.id, thumb)
      : m
        ? await getMedia('service', Number(m[1]), salon.id, thumb)
        : undefined;
  if (!media) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(media.bytes), {
    headers: { 'Content-Type': media.mime, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' },
  });
}
