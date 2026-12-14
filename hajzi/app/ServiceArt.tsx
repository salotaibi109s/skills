/**
 * Drawing shown for a service until the salon uploads a real photo, picked from words in its name.
 * Works in server and client components.
 */
type Kind = 'cut' | 'dryer' | 'dye' | 'nails' | 'skin' | 'makeup' | 'lashes' | 'henna' | 'spa' | 'bride' | 'other';

const RULES: [Kind, RegExp][] = [
  ['bride', /عروس|زفاف|ملكة/],
  ['dye', /صبغ|لون|هايلايت|ميش|بلياج|أومبري|اومبري/],
  ['dryer', /سشوار|استشوار|فرد|كيرلي|تمويج|بروتين|كيراتين|تسريح/],
  ['cut', /قص|شعر|أطراف|اطراف|غرة|قصة/],
  ['nails', /مناكير|منكير|مانيكير|بديكير|بدكير|باديكير|أظافر|اظافر|(^|\s)جل(\s|$)|أكريليك|اكريليك/],
  ['skin', /بشرة|تنظيف|فيشل|هيدرا|ماسك|تقشير/],
  ['makeup', /مكياج|ميك|ميكب/],
  ['lashes', /رموش|حواجب|تشقير|حاجب/],
  ['henna', /حناء|حنا|نقش/],
  ['spa', /مساج|سبا|مغربي|واكس|شمع|حلاوة|استرخاء/],
];

export function serviceKind(name: string): Kind {
  return RULES.find(([, re]) => re.test(name))?.[0] ?? 'other';
}

const PATHS: Record<Kind, React.ReactNode> = {
  cut: (
    <>
      <circle cx="17" cy="42" r="7" /><circle cx="17" cy="22" r="7" />
      <path d="M22 26 47 12M22 38 47 52M30 32h3" />
    </>
  ),
  dryer: (
    <>
      <path d="M10 22a12 12 0 0 1 12-12h14a8 8 0 0 1 0 16H22a12 12 0 0 1-12-4Z" />
      <path d="M26 26 22 52h9l3-26M44 14h8M44 18h10M44 22h8" />
    </>
  ),
  dye: (
    <>
      <path d="M14 50 36 28M33 25l6 6 12-12-6-6Z" />
      <path d="M14 50c-3 3-6 2-6 2s-1-3 2-6l4 4Z" />
      <path d="M44 40c0 4 3 7 6 7s6-3 6-7c0-4-6-11-6-11s-6 7-6 11Z" />
    </>
  ),
  nails: (
    <>
      <rect x="22" y="28" width="20" height="26" rx="5" />
      <path d="M27 28v-6h10v6M29 22V9h6v13" />
      <path d="M27 38h10" />
    </>
  ),
  skin: (
    <>
      <path d="M32 54c-11 0-18-10-18-22S21 10 32 10s18 10 18 22-7 22-18 22Z" />
      <path d="M24 30c2-2 4-2 6 0M34 30c2-2 4-2 6 0M27 42c3 2 7 2 10 0" />
      <circle cx="50" cy="14" r="2" /><circle cx="54" cy="22" r="1.5" /><circle cx="13" cy="16" r="1.5" />
    </>
  ),
  makeup: (
    <>
      <path d="M26 54V30h12v24ZM28 30V20l8-8v18" />
      <path d="M44 16l8-8M46 26l10-4M42 8l2-4" />
    </>
  ),
  lashes: (
    <>
      <path d="M8 34c8-10 18-14 24-14s16 4 24 14c-8 8-18 12-24 12S16 42 8 34Z" />
      <circle cx="32" cy="33" r="6" />
      <path d="M14 26l-4-5M22 22l-2-6M32 20v-6M42 22l2-6M50 26l4-5" />
    </>
  ),
  henna: (
    <>
      <path d="M32 10c-8 9-12 17-12 24a12 12 0 0 0 24 0c0-7-4-15-12-24Z" />
      <path d="M32 24v20M26 34c3 1 5 4 6 7M38 34c-3 1-5 4-6 7" />
    </>
  ),
  spa: (
    <>
      <path d="M32 50c-10-6-14-14-12-24 8 2 12 8 12 14 0-6 4-12 12-14 2 10-2 18-12 24Z" />
      <path d="M10 54h44M16 48c4-2 8-2 12 0s8 2 12 0 8-2 12 0" />
    </>
  ),
  bride: (
    <>
      <path d="M10 44 14 20l10 12 8-18 8 18 10-12 4 24Z" />
      <path d="M10 50h44" />
      <circle cx="14" cy="18" r="2.5" /><circle cx="32" cy="12" r="2.5" /><circle cx="50" cy="18" r="2.5" />
    </>
  ),
  other: (
    <>
      <path d="M32 8l5 14 14 5-14 5-5 14-5-14-14-5 14-5Z" />
      <path d="M50 40l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" />
    </>
  ),
};

/** Square tile with the service's drawing on a soft tint of the salon colour. */
export default function ServiceArt({ name, className }: { name: string; className?: string }) {
  // Decorative: wherever it is used the service name is already written next to it.
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
      <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" transform="translate(6.4 6.4) scale(.8)">
        {PATHS[serviceKind(name)]}
      </g>
    </svg>
  );
}
