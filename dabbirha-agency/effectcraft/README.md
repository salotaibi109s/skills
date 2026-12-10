# EffectCraft — المحرك الثاني للفيديو

محرك موشن ومؤثرات مفتوح المصدر (MIT/Apache) من storytold/effectcraft، الإصدار 0.26.0.
**Remotion يبقى الافتراضي.** المالك يختار المحرك مع كل فيديو في خطوة ٣ من `/produce`.

## متى نختار وش؟

| | Remotion (`reel/`) | EffectCraft |
|---|---|---|
| القوالب الجاهزة (الداكن، KitPromo، DubReach) | ✔ | ✘ |
| كابشن متزامن مع صوت ElevenLabs | ✔ (`build-timeline.mjs`) | يدوي |
| مؤثرات جاهزة (٣٠٨ مؤثر)، كاميرات 3D | محدود | ✔ |
| تصدير Lottie (أنيميشن للمتجر أو الموقع) | ✘ | ✔ |
| النضج | مجرّب عندنا | جديد، المطوّر نفسه يقول لسا مو للشغل الاحترافي |

## البناء (مرة وحدة لكل حاوية جديدة)

الملف التنفيذي ما يُرفع على المستودع (١٤٠ ميقا). في جلسة جديدة:

```bash
GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/storytold/effectcraft /home/user/storytold/effectcraft
cd /home/user/storytold/effectcraft && cargo build --release -p effectcraft-cli   # ~23 دقيقة
```

الملف: `/home/user/storytold/effectcraft/target/release/effectcraft-cli` (نسميه `$EC` تحت).

## طريقة الشغل (سطر الأوامر)

1. اكتب الخطوات في ملف JSON (مثال جاهز: `example-steps.json`):
   `comp.new` (1080×1920، 30fps) ← `layer.newText` ← `prop.addKey` للحركة ← `file.saveAs`.
2. نفّذها: `$EC run --commands steps.json`
3. معاينة إطار: `$EC render-frame --comp Main --time 1.5 --max-side 540 --out f.png proj.ecproj`
4. الرندر: `$EC render --comp Main --out video.mp4 --format h264 proj.ecproj`
5. Lottie: `$EC exec file.exportLottie '{"comp":"Main","path":"main.json"}' proj.ecproj`

- اكتشاف الأوامر: `$EC commands --filter <كلمة> --json` (يطلع لك البارامترات).
- خصائص طبقة: `$EC props <comp> <layer> --flat`.
- العربي يطلع موصول وسليم (جرّبناه بخط النظام). الخطوط المتاحة: Cairo، Almarai، Noto Naskh Arabic.
- الصوت: نولّده بنفس `reel/scripts/generate-audio.mjs`، ونركّبه على الفيديو بـ ffmpeg.

## السرعة (تجربة 2026-12-10)
مقطع ٣ ثواني 1080×1920 انرندر في ٥ ثواني تقريباً، على المعالج بدون كرت شاشة.

## على جهاز المالك (اختياري)
نزّل البرنامج من getartcraft.com/apps/effectcraft، وفعّل Settings ← AI agents في ArtCraft Launcher،
أو: `claude mcp add effectcraft -- effectcraft-cli mcp`. كذا Claude يتحكم بالنافذة المفتوحة مباشرة.
