import { appUrl } from './mail';

export function rootDomain(): string {
  return (process.env.ROOT_DOMAIN || 'hajzi.app').toLowerCase();
}

/**
 * Salon subdomains (lamsa.hajzi.app) need a wildcard DNS record on our own domain.
 * A free host address such as web-xxx.up.railway.app can't have one, so there every
 * link uses the path form (web-xxx.up.railway.app/s/lamsa). SALON_LINKS=path|subdomain overrides.
 */
export function salonSubdomains(): boolean {
  const v = process.env.SALON_LINKS;
  if (v === 'path') return false;
  if (v === 'subdomain') return true;
  return !/\.(up\.railway\.app|railway\.app|vercel\.app|onrender\.com|fly\.dev)$/.test(rootDomain());
}

/** The salon's public booking page. */
export function salonUrl(slug: string): string {
  return salonSubdomains() ? `https://${slug}.${rootDomain()}` : `https://${rootDomain()}/s/${slug}`;
}

/** salonUrl without https://, for showing to people. */
export function salonUrlLabel(slug: string): string {
  return salonUrl(slug).replace(/^https:\/\//, '');
}

/**
 * Link to a booking's confirmation page, on the salon's own subdomain in production
 * (lamsa.hajzi.app/b/<code>) so customers only ever see the salon's address.
 */
export function bookingLink(slug: string, code: string): string {
  if (process.env.NODE_ENV === 'production' && !process.env.APP_URL) {
    return `${salonUrl(slug)}/b/${code}`;
  }
  return `${appUrl()}/s/${slug}/b/${code}`;
}
