import { SOCIAL_CARD_PATH } from '@/site/lib/socialCard';

/** Former address of the generated share card: links shared before keep a working picture. */
export function GET(): Response {
  return new Response(null, { status: 308, headers: { Location: SOCIAL_CARD_PATH, 'Cache-Control': 'public, max-age=86400' } });
}
