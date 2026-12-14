import { getSalonBySlug } from '@/lib/db';
import { getLogo } from '@/lib/logo';

export const dynamic = 'force-dynamic';

/** The salon's uploaded logo. The URL carries ?v=<version>, so it can be cached for good. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const salon = await getSalonBySlug(slug);
  const logo = salon && (await getLogo(salon.id));
  if (!logo) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(logo.data), {
    headers: {
      'Content-Type': logo.mime,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
