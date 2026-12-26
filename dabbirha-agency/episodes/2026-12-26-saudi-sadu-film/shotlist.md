# «خيط» — فيلم وطني سينمائي عن السعودية: قائمة اللقطات والبرومتات

**المدة:** ٤٠ لقطة × ٥ ثواني = ٣:٢٠ · **المقاس:** 16:9 · **التوليد:** Wan 2.2 على Qwen (مجاني)

## طريقة الربط (السر)
- فيه **٤١ صورة مفتاحية** (K0 إلى K40). كل لقطة فيديو تبدأ من صورة وتنتهي بالصورة اللي بعدها:
  - لقطة 1 = أول فريم K0، وآخر فريم K1.
  - لقطة 2 = أول فريم K1، وآخر فريم K2.
  - وهكذا لين آخر لقطة.
- **النتيجة:** آخر فريم في كل لقطة هو نفسه أول فريم في اللي بعدها، والفيلم كله يطلع لقطة وحدة متصلة.
- **إذا Qwen ما يدعم آخر فريم:** ولّد بأول فريم بس، وأرسل لي المقطع. أطلّع لك آخر فريم منه، ويصير هو أول فريم للقطة اللي بعدها.
- **الصور:** ولّدها بـ Qwen Image بنفس البرومت. حط **ستايل الختام** في آخر كل برومت صورة، و**ستايل الحركة** في آخر كل برومت فيديو، عشان يتوحد اللون والإحساس.

**ستايل الصور (يُلصق آخر كل برومت صورة):**
```
cinematic film still, shot on ARRI Alexa 65 with anamorphic lens, natural film grain, warm golden highlights and deep teal shadows, photorealistic, 16:9, no text, no logos
```
**ستايل الحركة (يُلصق آخر كل برومت فيديو):**
```
smooth slow cinematic camera movement, realistic physics, consistent lighting, no text, no logos
```
**Negative prompt (للصور والفيديو):**
```
text, letters, arabic script, watermark, logo, flag, extra fingers, deformed hands, distorted face, cartoon, low quality, flicker, jitter
```

## الممنوعات
- **لا علم:** فيه الشهادة، والذكاء الاصطناعي يشوّه الكتابة، وهذا ما يليق. اللون الأخضر يكفي.
- **لا كتابة داخل اللقطات:** كل النصوص العربية أضيفها بـ Remotion.
- **لا وجوه قريبة لناس حقيقيين، ولا مسؤولين، ولا شعارات جهات أو مشاريع حكومية.** الناس يطلعون من ورا أو من الجنب، أو اليدين بس.

## الصور المفتاحية

**K0** — `extreme macro, near darkness, elderly woman's weathered hands with faded henna and a silver ring working a wooden ground loom, red and black Sadu wool, single warm oil-lamp light from the left, black background`
**K1** — `macro of a single red wool thread pulled taut across the frame, fibers glowing in warm lamp light, dark background`
**K2** — `low angle on fine desert sand at pre-dawn, a thin red line running straight across the sand to the horizon, deep blue sky, first light on the horizon`
**K3** — `aerial view of the Empty Quarter dunes at sunrise, one long knife-edge dune crest glowing red-orange as a continuous line, the rest of the dunes in blue shadow`
**K4** — `high aerial wide shot of endless golden dunes in the morning, a small camel caravan of five camels and one rider in white thobe far below, long shadows on the sand`
**K5** — `ground level close-up of camel feet stepping on soft sand, sand spraying, strong backlight from the low sun, slow motion feel`
**K6** — `the Tuwaiq escarpment cliffs at golden hour, sheer cliffs dropping to a vast hazy plain, a lone man in thobe and shemagh standing at the edge seen from behind as a small silhouette`
**K7** — `same cliff edge at blue hour, the figure tiny on the edge, first stars appearing in a deep blue sky`
**K8** — `milky way over desert rock formations at night, a small campfire glowing beside a black Bedouin goat-hair tent, silhouettes`
**K9** — `close-up of campfire sparks rising into a starry night sky, sparks and stars blending together`
**K10** — `night sky full of bright stars, thin faint golden lines connecting the stars like an old hand-drawn navigation chart`
**K11** — `close-up of ancient petroglyphs of camels, ibex and human figures carved into sandstone, raking cool moonlight`
**K12** — `monumental Nabataean rock-cut tomb facade carved into a lone sandstone outcrop in the AlUla desert, soft dawn light, no people`
**K13** — `interior corridor of a traditional Najdi mud-brick house, warm light beams through triangular wall openings, palm trunk ceiling beams, floating dust`
**K14** — `traditional Najdi mud-brick courtyard with triangular crenellations and a wooden door painted with colorful geometric patterns, afternoon sun`
**K15** — `macro of a traditional painted Najdi wooden door, red, green and yellow triangle patterns, wood grain texture`
**K16** — `low-lit majlis, a brass dallah pouring golden Arabic coffee into a small finjan held by a hand, steam rising, dates in a bowl, cardamom pods on a tray`
**K17** — `macro of golden Arabic coffee surface inside a small white finjan, light foam, steam swirling up`
**K18** — `soft white steam and fog filling the whole frame, gentle light`
**K19** — `aerial shot above a sea of clouds over the green Asir mountains, terraced slopes peeking through, soft morning light`
**K20** — `Rijal Almaa village, tall stone tower houses with white painted window frames clinging to a green mountain, mist in the valley`
**K21** — `close detail of a stone house window frame painted in colorful Asiri geometric patterns of red, blue and yellow triangles, a light curtain moving`
**K22** — `top-down view of clear turquoise Red Sea water, coral reef visible beneath, the shadow of a traditional wooden fishing boat`
**K23** — `half over-under split shot, a wooden fishing boat on the surface above and a colorful coral reef below the waterline, sunlight`
**K24** — `underwater Red Sea coral reef, schools of colorful fish, sun rays piercing the water`
**K25** — `a whale shark gliding slowly through sun rays above the reef, calm blue water`
**K26** — `underwater looking up at the sparkling sea surface, light ripples forming a glowing net pattern`
**K27** — `night aerial view of a modern city grid of golden lights, highways glowing like veins, seen from high above`
**K28** — `night skyline of Riyadh with modern towers, long-exposure traffic light trails, one bright red light trail running along a highway`
**K29** — `street level at night, light trails, a modern elevated metro train passing, reflections on glass`
**K30** — `modern design studio at night, young Saudi woman in a black abaya and hijab seen from the side and behind, drawing a colorful Sadu-inspired pattern on a large screen with a stylus`
**K31** — `close-up of hands typing on a keyboard, glowing code on the monitor reflected on the desk, dark room`
**K32** — `workshop at dawn, young Saudi man in a white thobe seen from the side assembling a small drone, soft window light, tools on the bench`
**K33** — `dawn above city rooftops, a small drone flying alongside a saker falcon, golden sky`
**K34** — `close tracking shot of a saker falcon in flight, detailed feathers lit by golden dawn light`
**K35** — `a falcon landing on the leather-gloved hand of a falconer in shemagh seen from behind, standing on a dune at sunrise, a city skyline faint on the far horizon`
**K36** — `close-up of the falconer's leather glove with a red Sadu woven strap wrapped around the wrist`
**K37** — `macro of a single red wool thread glowing in warm lamp light, dark background`
**K38** — `elderly woman's hands with faded henna passing a red wool thread into a small child's hand, warm oil-lamp light, dark background`
**K39** — `top-down shot of a large Sadu woven textile filling the frame, red, black and white geometric patterns`
**K40** — `aerial view of desert dunes at golden hour, the dune ridges forming geometric patterns that echo Sadu weaving`

## لقطات الفيديو


### المقدمة · الخيط

**لقطة 1** (من 0 إلى 5 ث) · أول فريم **K0** ← آخر فريم **K1**
`slow push-in, the fingers pull one red wool thread tight, macro of a single red wool thread pulled taut across the frame`

**لقطة 2** (من 5 إلى 10 ث) · أول فريم **K1** ← آخر فريم **K2**
`camera tracks right along the thread, the darkness behind it slowly turns pre-dawn blue and the thread lies on sand, low angle on fine desert sand at pre-dawn`

**لقطة 3** (من 10 إلى 15 ث) · أول فريم **K2** ← آخر فريم **K3**
`camera rises slowly, the sun comes up and the red line widens into the glowing crest of a dune, aerial view of the Empty Quarter dunes at sunrise`

**لقطة 4** (من 15 إلى 20 ث) · أول فريم **K3** ← آخر فريم **K4**
`drone glides forward along the glowing dune crest, high aerial wide shot of endless golden dunes in the morning`


### الفصل الأول · الأرض

**لقطة 5** (من 20 إلى 25 ث) · أول فريم **K4** ← آخر فريم **K5**
`slow lateral drone track, camel shadows stretch across the dunes, ground level close-up of camel feet stepping on soft sand`

**لقطة 6** (من 25 إلى 30 ث) · أول فريم **K5** ← آخر فريم **K6**
`feet step through, sand blows up in the wind and fills the frame, through the haze a cliff appears, the Tuwaiq escarpment cliffs at golden hour`

**لقطة 7** (من 30 إلى 35 ث) · أول فريم **K6** ← آخر فريم **K7**
`slow orbit around the lone figure, the sun sets, same cliff edge at blue hour`

**لقطة 8** (من 35 إلى 40 ث) · أول فريم **K7** ← آخر فريم **K8**
`sky darkens like a time-lapse, the milky way rises, milky way over desert rock formations at night`

**لقطة 9** (من 40 إلى 45 ث) · أول فريم **K8** ← آخر فريم **K9**
`slow push toward the campfire, sparks rise, close-up of campfire sparks rising into a starry night sky`

**لقطة 10** (من 45 إلى 50 ث) · أول فريم **K9** ← آخر فريم **K10**
`camera tilts up following the sparks as they become stars, night sky full of bright stars`

**لقطة 11** (من 50 إلى 55 ث) · أول فريم **K10** ← آخر فريم **K11**
`the golden constellation lines drift downward and settle as carved lines on rock, close-up of ancient petroglyphs of camels`

**لقطة 12** (من 55 إلى 60 ث) · أول فريم **K11** ← آخر فريم **K12**
`the light shifts from moonlight to warm dawn across the carvings while the camera pulls back, monumental Nabataean rock-cut tomb facade carved into a lone sandstone outcrop in the AlUla desert`


### الفصل الثاني · الذاكرة

**لقطة 13** (من 60 إلى 65 ث) · أول فريم **K12** ← آخر فريم **K13**
`slow push toward the dark carved doorway until its darkness fills the frame, interior corridor of a traditional Najdi mud-brick house`

**لقطة 14** (من 65 إلى 70 ث) · أول فريم **K13** ← آخر فريم **K14**
`camera moves forward through the corridor, light beams sweep past, traditional Najdi mud-brick courtyard with triangular crenellations and a wooden door painted with colorful geometric patterns`

**لقطة 15** (من 70 إلى 75 ث) · أول فريم **K14** ← آخر فريم **K15**
`slow push toward the painted wooden door, macro of a traditional painted Najdi wooden door`

**لقطة 16** (من 75 إلى 80 ث) · أول فريم **K15** ← آخر فريم **K16**
`the pattern shapes rotate and settle into the curve of a brass dallah spout, low-lit majlis`

**لقطة 17** (من 80 إلى 85 ث) · أول فريم **K16** ← آخر فريم **K17**
`slow motion pour, camera moves to the cup, macro of golden Arabic coffee surface inside a small white finjan`

**لقطة 18** (من 85 إلى 90 ث) · أول فريم **K17** ← آخر فريم **K18**
`camera rises with the steam until it fills the frame, soft white steam and fog filling the whole frame`

**لقطة 19** (من 90 إلى 95 ث) · أول فريم **K18** ← آخر فريم **K19**
`the steam thins and opens into clouds over green mountains, aerial shot above a sea of clouds over the green Asir mountains`

**لقطة 20** (من 95 إلى 100 ث) · أول فريم **K19** ← آخر فريم **K20**
`drone descends gently through the clouds, Rijal Almaa village`


### الفصل الثالث · الحياة

**لقطة 21** (من 100 إلى 105 ث) · أول فريم **K20** ← آخر فريم **K21**
`slow crane up the tower houses, close detail of a stone house window frame painted in colorful Asiri geometric patterns of red`

**لقطة 22** (من 105 إلى 110 ث) · أول فريم **K21** ← آخر فريم **K22**
`the painted colors flow like liquid paint and wash into turquoise water, top-down view of clear turquoise Red Sea water`

**لقطة 23** (من 110 إلى 115 ث) · أول فريم **K22** ← آخر فريم **K23**
`the boat glides slowly across the frame, half over-under split shot`

**لقطة 24** (من 115 إلى 120 ث) · أول فريم **K23** ← آخر فريم **K24**
`camera dives beneath the waterline, underwater Red Sea coral reef`

**لقطة 25** (من 120 إلى 125 ث) · أول فريم **K24** ← آخر فريم **K25**
`smooth glide forward through the reef, a whale shark gliding slowly through sun rays above the reef`

**لقطة 26** (من 125 إلى 130 ث) · أول فريم **K25** ← آخر فريم **K26**
`camera follows the whale shark upward toward the surface, underwater looking up at the sparkling sea surface`

**لقطة 27** (من 130 إلى 135 ث) · أول فريم **K26** ← آخر فريم **K27**
`the net of light ripples transforms into a grid of city lights seen from above, night aerial view of a modern city grid of golden lights`

**لقطة 28** (من 135 إلى 140 ث) · أول فريم **K27** ← آخر فريم **K28**
`slow forward flight over the city, night skyline of Riyadh with modern towers`


### الفصل الرابع · الحاضر

**لقطة 29** (من 140 إلى 145 ث) · أول فريم **K28** ← آخر فريم **K29**
`camera follows the red light trail down toward street level, street level at night`

**لقطة 30** (من 145 إلى 150 ث) · أول فريم **K29** ← آخر فريم **K30**
`the metro passes, its window reflections dissolve into a studio interior, modern design studio at night`

**لقطة 31** (من 150 إلى 155 ث) · أول فريم **K30** ← آخر فريم **K31**
`the pattern on the screen turns into lines of code, close-up of hands typing on a keyboard`

**لقطة 32** (من 155 إلى 160 ث) · أول فريم **K31** ← آخر فريم **K32**
`the screen glow dissolves into a dawn workshop, workshop at dawn`

**لقطة 33** (من 160 إلى 165 ث) · أول فريم **K32** ← آخر فريم **K33**
`the drone lifts off and flies out through the window into the dawn sky, dawn above city rooftops`

**لقطة 34** (من 165 إلى 170 ث) · أول فريم **K33** ← آخر فريم **K34**
`camera moves closer to the falcon as the drone peels away, close tracking shot of a saker falcon in flight`

**لقطة 35** (من 170 إلى 175 ث) · أول فريم **K34** ← آخر فريم **K35**
`the falcon dives toward the desert edge of the city, a falcon landing on the leather-gloved hand of a falconer in shemagh seen from behind`

**لقطة 36** (من 175 إلى 180 ث) · أول فريم **K35** ← آخر فريم **K36**
`slow push-in toward the glove as the falcon settles, close-up of the falconer's leather glove with a red Sadu woven strap wrapped around the wrist`


### الخاتمة · من يد ليد

**لقطة 37** (من 180 إلى 185 ث) · أول فريم **K36** ← آخر فريم **K37**
`push into the red woven strap until one thread fills the frame, macro of a single red wool thread glowing in warm lamp light`

**لقطة 38** (من 185 إلى 190 ث) · أول فريم **K37** ← آخر فريم **K38**
`slow pull back revealing the elderly hands holding the thread, elderly woman's hands with faded henna passing a red wool thread into a small child's hand`

**لقطة 39** (من 190 إلى 195 ث) · أول فريم **K38** ← آخر فريم **K39**
`the child's hand starts weaving, camera pulls back and rises above the loom, top-down shot of a large Sadu woven textile filling the frame`

**لقطة 40** (من 195 إلى 200 ث) · أول فريم **K39** ← آخر فريم **K40**
`the textile pattern slowly turns into desert dunes as the camera rises high, aerial view of desert dunes at golden hour`
