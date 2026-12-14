import { appUrl } from './mail';

/**
 * Link to a booking's confirmation page, on the salon's own subdomain in production
 * (lamsa.hajzi.app/b/<code>) so customers only ever see the salon's address.
 */
export function bookingLink(slug: string, code: string): string {
  if (process.env.NODE_ENV === 'production' && !process.env.APP_URL) {
    return `https://${slug}.${process.env.ROOT_DOMAIN || 'hajzi.app'}/b/${code}`;
  }
  return `${appUrl()}/s/${slug}/b/${code}`;
}
