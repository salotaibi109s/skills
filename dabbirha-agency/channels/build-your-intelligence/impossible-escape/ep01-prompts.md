# الحلقة ١ · الغرفة التي لا باب لها
## المرحلة الخامسة: AI Visual Production (مسودة ١)

مبنية على `ep01-shotlist.md` · ١٤ صورة + ١٤ فيديو (اللقطة ٩ والـ١٧ تتسوى في المونتاج)

> **تنبيه:** هذي برومتات بس. ما ولّدت أي صورة أو فيديو.

---

## قبل ما تبدأ
1. **الصورة المرجعية:** `saud-reference.png` (في نفس المجلد). ارفعها مع **كل** برومت صورة.
2. **الترتيب:** ولّد الصورة أول، واعتمدها، وبعدها حوّلها فيديو (image-to-video) بالصورة نفسها كأول فريم.
3. **العدّاد والنصوص العربية** ما تنحط في التوليد أبداً. تنضاف في المونتاج.
4. **الأداة:**
   - **الصور:** أي أداة تقبل صورة مرجعية (Gemini أو Nano Banana أو غيرها).
   - **الفيديو:** أي أداة image-to-video (Wan أو Kling أو Veo). مدة كل مقطع ٥ ثواني تكفي، ونقصّه في المونتاج.
5. **إذا الأداة ما تقبل مرجع:** انسخ «وصف سعود» كامل في كل برومت، وتوقّع إن الشكل بيتغير شوي.

### وصف سعود (يُلصق في كل برومت صورة)
```
Saud: a minimalist flat 2D stickman character, exactly like the reference image. Perfectly round navy-blue head (#1F3A5F) with simple white line facial features, thin navy-blue stick body, arms and legs with rounded ends, no hands or fingers detail, no clothes. Mustard-yellow baseball cap (#F2A900) with the brim pointing to the side, round yellow-rimmed glasses.
```

### الستايل (يُلصق في آخر كل برومت صورة)
```
Cinematic 2D stickman animation style, flat vector character on a richly lit semi-realistic sci-fi underground room, dark navy and cinematic blue palette, cyan rim light behind the character so his dark body stands out, red warning accents, volumetric light, soft shadows, subtle film grain, vertical 9:16 composition, high detail environment, no text, no letters, no numbers on screen.
```

### البرومت السلبي العام (لكل الصور والفيديو)
```
different character, character redesign, realistic human, 3D human, clothes, hands with fingers, extra limbs, missing limbs, distorted limbs, broken stick body, thick body, different head shape, different cap color, missing glasses, missing cap, changing colors, extra characters, text, letters, numbers, watermark, logo, subtitles, blurry, low quality, horror, blood, gore, scary monster, room layout change, extra doors, visible door handle
```

### الغرفة (ثابتة، للمقارنة بين اللقطات)
مربعة، جدران معدنية كحلية. **يسار:** لوحة أرقام مضيئة ٣×٤. **يمين:** لوح معدني بحجم باب بدون مقبض، وخلفه إضاءة سماوية، وقدامه على الأرض خدش ربع دائرة، وعند أسفله خيط أحمر رفيع. **الجدار الأمامي:** شاشة كبيرة سوداء.

---

## اللقطة ١ · 0:00–0:03 · صورة + فيديو
**IMAGE PROMPT**
```
Extreme close-up of Saud's round navy-blue face in near-total darkness, his white line eyes suddenly wide open, startled, a thin cyan light streak grazing the side of his head and the rim of his yellow glasses, the yellow cap barely visible at the top of the frame, deep black background with faint blue haze. [وصف سعود] [الستايل]
```
**VIDEO PROMPT** (٣ث)
```
Static camera. Saud's eyes snap open, then he lifts his head slightly in shock. The cyan light streak flickers once. Subtle dust particles float. Keep the character's shape and colors identical to the first frame.
```
**مرجع:** صورة سعود.

## اللقطة ٢ · 0:03–0:06 · صورة + فيديو
**IMAGE PROMPT**
```
Top-down bird's-eye wide shot of a square sci-fi metal room with dark navy walls and a blue-grey floor. Saud stands small in the exact center. Left wall: a glowing 3x4 keypad panel. Right wall: a door-sized smooth metal panel with no handle, cyan light leaking from its edges. On the floor right in front of that panel: a faint quarter-circle scratch arc catching a soft glint of light. A thin red thread lies on the floor at the bottom of the panel. Front wall: a large black screen. [وصف سعود] [الستايل]
```
**VIDEO PROMPT** (٣ث)
```
Camera slowly rotates 10 degrees clockwise from above. Saud stands up and turns around in place, looking for an exit. The room lights fade in gradually. The red thread flutters very slightly. Room layout stays exactly the same.
```
**مرجع:** صورة سعود. **أهم لقطة:** تأكد إن الخدش والخيط باينين قبل ما تعتمدها.

## اللقطة ٣ · 0:06–0:10 · صورة + فيديو
**IMAGE PROMPT**
```
Low-angle medium-wide shot from behind Saud: his back fills the lower third of the frame, facing a large wall screen that glows white with a pulsing white ring of light in its center. Above the screen, an empty dark rectangular display panel. Cool blue room, the screen light casting a long shadow of Saud toward the camera. [وصف سعود] [الستايل]
```
**VIDEO PROMPT** (٤ث)
```
Slow push-in toward the screen. The white ring pulses rhythmically as if speaking. Saud stays frozen, only a tiny flinch on each pulse. The display panel above the screen lights up red at the end.
```
**مرجع:** صورة سعود. (الرقم «60» يتحط في المونتاج.)

## اللقطة ٤ · 0:10–0:15 · صورة + فيديو
**IMAGE PROMPT**
```
Side-view medium shot: Saud running fast to the left toward a glowing 3x4 keypad on a dark navy metal wall, body leaning forward, legs mid-stride, eager and hasty expression. Motion blur on the floor lights, cyan rim light behind him, the keypad glowing pale blue. [وصف سعود] [الستايل]
```
**VIDEO PROMPT** (٥ث)
```
Fast horizontal tracking shot following Saud as he runs left and stops in front of the keypad. Natural stickman running motion, consistent limb lengths.
```
**مرجع:** صورة سعود (وضعية الجري في الصف الأول، الثالثة).

## اللقطة ٥ · 0:15–0:20 · صورة + فيديو
**IMAGE PROMPT**
```
Close-up of a glowing 3x4 sci-fi keypad on a metal wall, the thin rounded navy-blue stick arm of Saud reaching in and pressing a button. The pressed button flashes red, the rest glow pale blue. Shallow depth of field. [وصف سعود] [الستايل]
```
**VIDEO PROMPT** (٥ث)
```
Static camera with a light handheld shake. The navy stick arm taps several buttons quickly at random; each press flashes red and the whole panel briefly blinks red. Buttons have no readable symbols.
```
**مرجع:** صورة سعود (عشان لون اليد وسماكتها).

## اللقطة ٦ · 0:20–0:26 · صورة + فيديو
**IMAGE PROMPT**
```
Low-angle medium shot looking up at Saud in front of the keypad, slapping it with his flat stick hand, angry frustrated face with white line eyebrows angled down, red warning light flashing across the wall, cyan rim light behind him. [وصف سعود] [الستايل]
```
**VIDEO PROMPT** (٦ث)
```
Slow push-in. Saud presses faster and faster, then slaps the panel with his palm. Red light pulses in sync. Keep his face simple and his body proportions identical.
```
**مرجع:** صورة سعود (التعبير الغاضب في الصف الثاني، الثانية).

## اللقطة ٧ · 0:26–0:30 · صورة + فيديو
**IMAGE PROMPT**
```
Close-up of an empty rectangular digital display panel mounted on a dark navy metal wall, glowing bright red, slight lens bloom, rivets and cables around it. No characters. [الستايل]
```
**VIDEO PROMPT** (٤ث)
```
Static camera. The red display glow pulses on each second like a ticking clock. Faint dust drifts in the red light.
```
**مرجع:** ما يحتاج. (الأرقام 44 ← 40 في المونتاج.)

## اللقطة ٨ (+٩) · 0:30–0:42 · صورة + فيديو
**IMAGE PROMPT**
```
Floor-level wide shot of the square room: Saud sits on the floor on the left side of the frame, exhausted, shoulders slumped, catching his breath. On the right side, the smooth metal door panel with cyan light leaking from its edges; at its base the thin red thread is lifted and fluttering in a draft, and the quarter-circle scratch arc on the floor in front of it catches a soft glint. Calm cool blue light. [وصف سعود] [الستايل]
```
**VIDEO PROMPT** (٦ث)
```
Static camera. Saud's shoulders rise and fall as he breathes heavily. Only the red thread at the base of the right panel flutters steadily, as if air is coming through a gap. Nothing else moves.
```
**مرجع:** صورة سعود (الجلوس في الصف الثاني، الرابعة). **اللقطة ٩:** تجميد آخر فريم من هذي اللقطة في المونتاج، مع بهتان ودائرتين حول الخيط والخدش.

## اللقطة ١٠ · 0:42–0:48 · صورة + فيديو
**IMAGE PROMPT**
```
Eye-level medium shot: Saud stands and walks slowly to the right toward the metal door panel, head tilted down, curious and focused, looking at the fluttering red thread on the floor. Cyan light from the panel edges grows stronger on his side. [وصف سعود] [الستايل]
```
**VIDEO PROMPT** (٦ث)
```
Camera tracks right with Saud at walking speed. He turns his head toward the thread, stands up fully and walks carefully toward the panel. The thread keeps fluttering.
```
**مرجع:** صورة سعود.

## اللقطة ١١ · 0:48–0:55 · صورة + فيديو
**IMAGE PROMPT**
```
Top-down close-up of the blue-grey metal floor: a clear quarter-circle scratch arc, starting from the bottom edge of a wall panel. Saud's navy stick knee and thin arm enter the frame, his rounded fingertip touching the start of the arc. Soft cyan glint along the scratch. [وصف سعود] [الستايل]
```
**VIDEO PROMPT** (٥ث)
```
Static top-down camera. The navy stick arm traces slowly along the full quarter-circle scratch from one end to the other. Light glints follow the fingertip.
```
**مرجع:** صورة سعود.

## اللقطة ١٢ · 0:55–1:02 · صورة + فيديو
**IMAGE PROMPT**
```
Eye-level medium close-up: Saud standing next to the smooth metal door panel on the right, turned toward camera, white line eyes wide with sudden understanding and a small confident smile. Strong cyan light leaking from the panel edges lights his side. [وصف سعود] [الستايل]
```
**VIDEO PROMPT** (٥ث)
```
Fast whip pan from the left wall keypad to the right, landing on Saud's face. He looks back at the keypad, then at the panel, and smiles. Motion blur only during the pan.
```
**مرجع:** صورة سعود (الابتسامة في الصف الأول، الثانية).

## اللقطة ١٣ · 1:02–1:08 · صورة + فيديو (أصعب لقطة)
**IMAGE PROMPT**
```
Over-the-shoulder medium shot from behind Saud: both of his thin navy stick arms pressed flat against the smooth metal door panel, body leaning in. A thin bright line of white light has just appeared along one vertical edge of the panel. Red warning light from above mixes with cyan. [وصف سعود] [الستايل]
```
**VIDEO PROMPT** (٥ث)
```
Static camera. Saud pushes the panel once, nothing happens, then pushes harder. The panel clicks, releases, and swings slowly inward toward him along the scratch on the floor; Saud steps back while pulling its edge. Bright white light spills through the opening.
```
**مرجع:** صورة سعود. **إذا خربت الحركة:** قسّمها مقطعين:
- **أ:** `Saud pushes the panel with both arms, body straining. A thin line of white light appears at its edge.`
- **ب:** `The panel swings inward toward the camera along the floor scratch, white light floods in, Saud steps back.`

## اللقطة ١٤ · 1:08–1:12 · صورة + فيديو
**IMAGE PROMPT**
```
Eye-level close-up of Saud's face lit by bright white light from an open doorway in front of him, relieved small smile, a soft glow on his yellow glasses and cap, dark blue room fading behind him. [وصف سعود] [الستايل]
```
**VIDEO PROMPT** (٤ث)
```
Slow push-in. Saud breathes out in relief and his small smile appears. The white light flickers softly.
```
**مرجع:** صورة سعود.

## اللقطة ١٥ · 1:12–1:17 · صورة + فيديو
**IMAGE PROMPT**
```
Medium-wide shot inside a small cylindrical sci-fi elevator with dark blue metal walls. Saud stands in the center looking up at a large blank glowing panel on the wall above the door. Blue light strips move upward on the walls. Curious, puzzled expression. [وصف سعود] [الستايل]
```
**VIDEO PROMPT** (٥ث)
```
Camera tilts up slowly as the elevator rises; light strips slide downward along the walls to show upward motion. Saud looks up at the panel.
```
**مرجع:** صورة سعود. (الرقم «10» ← «9» وكلمة «نواة» تنحط في المونتاج على اللوحة.)

## اللقطة ١٦ · 1:17–1:22 · صورة + فيديو
**IMAGE PROMPT**
```
Close-up of Saud on the right side of the frame inside the elevator, frozen, slowly turning his head toward a small screen on the left wall that glows with a pulsing white ring, its light falling on his face. Slightly worried expression. Dark blue tones. [وصف سعود] [الستايل]
```
**VIDEO PROMPT** (٥ث)
```
Very slow push-in. The white ring pulses twice. Saud freezes, then slowly turns his head toward the screen. The screen light grows on his face.
```
**مرجع:** صورة سعود (الخوف في الصف الأول، الثالثة).

## اللقطة ١٧ · 1:22–1:24 · مونتاج بس
كادر أسود، والعنوان «الحلقة ٢: الأبواب الثلاثة» يتحط في المونتاج.

---

## ملخص التوليد
| النوع | العدد | ملاحظة |
|---|---|---|
| صور | ١٤ | كلها بصورة سعود المرجعية ما عدا اللقطة ٧ |
| فيديو | ١٤ مقطع ٤–٦ ثواني (١٥ إذا انقسمت اللقطة ١٣) | image-to-video من الصورة المعتمدة |
| مونتاج بس | اللقطة ٩ و١٧ + العدّاد + كل النصوص | |

status: needs-review
