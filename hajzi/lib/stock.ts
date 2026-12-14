import fs from 'node:fs';
import path from 'node:path';

/**
 * Built-in photo library: a ready photo for a service, picked from words in its name,
 * shown until the salon uploads its own. Files live in public/images/services/<file>
 * with a 512px copy in public/images/services/thumb/<file>.
 * Order matters: the first rule that matches wins. If its photo is not there, no photo is used
 * (better the drawing than a photo of another service).
 */
const RULES: [string, RegExp][] = [
  ['09-bridal-beauty.jpg', /عروس|زفاف|ملكة/],
  ['10-henna.jpg', /حناء|حنا|نقش/],
  ['16-makeup.jpg', /مكياج|ميك ?اب|ميكب/],
  ['15-eyelashes.jpg', /رموش/],
  ['14-eyebrows.jpg', /حواجب|حاجب|تشقير/],
  ['06-occasion-hairstyle.jpg', /تسريحة|تسريحات|رفعة|مناسب/],
  ['08-scalp-treatment.jpg', /حمام زيت|زيت|فروة|علاج الشعر|علاج شعر/],
  ['05-keratin.jpg', /كيراتين|بروتين|فرد|بوتكس شعر|نانو/],
  ['03-balayage.jpg', /هايلايت|بالياج|بلياج|ميش|أومبري|اومبري/],
  ['02-hair-color.jpg', /صبغ|لون/],
  ['04-blow-dry.jpg', /سشوار|استشوار|تسريح|كيرلي|ويفي|تمويج/],
  ['07-hair-wash.jpg', /غسيل|غسل|شامبو/],
  ['13-moroccan-bath.jpg', /مغربي|حمام/],
  ['11-waxing.jpg', /واكس|شمع|حلاوة|إزالة|ازالة/],
  ['12-massage.jpg', /مساج|استرخاء|سبا/],
  ['19-gel-nails.jpg', /(^|\s)جل(\s|$)|أكريليك|اكريليك|تركيب أظافر|تركيب اظافر/],
  ['20-manicure.jpg', /مناكير|منكير|مانيكير|أظافر|اظافر/],
  ['21-pedicure.jpg', /بديكير|بدكير|باديكير/],
  ['18-facial-mask.jpg', /ماسك|نضارة|ترطيب|تقشير/],
  ['17-facial-device.jpg', /بشرة|تنظيف|فيشل|هيدرا|ديرما/],
  ['01-haircut.jpg', /قص|قصة|أطراف|اطراف|غرة|شعر/],
];

const DIR = path.join(process.cwd(), 'public', 'images', 'services');
let present: Set<string> | null = null;

/** Library files that are actually there (checked once), so a missing photo falls back to the drawing. */
function files(): Set<string> {
  if (!present) {
    try {
      present = new Set(fs.readdirSync(DIR).filter((f) => f.endsWith('.jpg')));
    } catch {
      present = new Set();
    }
  }
  return present;
}

/** Library photo for a service name: { full, thumb } paths, or null when none fits. */
export function stockPhoto(name: string): { full: string; thumb: string } | null {
  const have = files();
  const file = RULES.find(([, re]) => re.test(name))?.[0];
  return file && have.has(file) ? { full: `/images/services/${file}`, thumb: `/images/services/thumb/${file}` } : null;
}
