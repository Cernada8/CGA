# CGA first screen: critique and options

Measured on the live page at 390x844 and 1440x900, plus 320x568, 844x390, 768x1024 and 1920x1080, with the real WebGL dust running, at several moments. Contrast is the logo's off-white against the pixels behind it with the logo hidden, sampled at 4 moments. It is a sample, not a worst case. Evidence: `actual-*.png`, `pruebas/crit-*.png`.

**Verdict:** a strong poster and a weak opening. It shows who, but not what (jiu-jitsu clothing), and the one thing that can be ordered is a line of text. On desktop the logo has also outgrown its frame.

## Already works: keep
- The logo is the h1, sharp and huge. Nobody will forget the name.
- The dust is specific to this brand. It is not a stock video or a gradient.
- "Síguenos en Instagram" is visible at every size tested, at least 44 px high.
- The S23 link is minimal, honest and free of shop language.
- The first paint does not wait for the canvas. In this local, unthrottled run LCP was about 0.2 s, on a text element. That says nothing about 4G.

## Both devices
1. **Nothing says what CGA is.** No garment, person, tatami or word for clothing. An academy or sponsor arriving cold sees a metal-band logo on smoke. *Do:* let one real thing share the screen (option B or D).
2. **The orderable kit is invisible.** "S23 Machine 2.0, ya disponible" means nothing if you don't already know it. The site has four good cutouts and a gold accent for this kit, and uses neither here: the dot is khaki. *Do:* show the kit, or at least use its gold.
3. **Logo contrast is left to chance.** The small line, TRAINING HARD, suffers most. On phone up to 27% of the area behind it fell below 4.5:1 and up to 19% below 3:1 (lowest pixel 1.7:1). On desktop, with the front fog on, up to 14% of the area behind CGA fell below 4.5:1 (lowest 1.5:1). It stays readable because it is big, but its edges dissolve. *Do:* keep bright dust out of the logo by composition (a CSS mask on the canvas), not with a dark halo.
4. **The halo and the front fog are patches.** The halo shows as a brown oval ring around the logo. The fog only lightens, and it sits over the lower half, where the thinnest lettering is. *Do:* remove both once the dust is masked.
5. **The main button is camouflaged.** The Instagram button is the same khaki (#a39c84) as the dust under the header. The accent is spent on the background, so it no longer signals "tap here". *Do:* separate button and dust, by place (A) or by colour (B).
6. **The name appears twice within a thumb's length.** The header badge also reads CGA TRAINING HARD. Minor. It could wait until the big logo has scrolled away.

## Phone
1. **Landscape is broken (844x390).** The section has a 420 px minimum, taller than the screen. The pill (y 356-400) covers the bottom 13 px of the logo (which ends at y 369) and is itself cut 10 px by the screen edge. *Do:* drop the minimum height in landscape and give the pill its own space.
2. **The main action is in the hardest place to reach.** Instagram sits at y 10-54 of 844; the secondary link sits at y 780-824, under the thumb. The priorities are upside down. *Do:* move Instagram down (A, D).
3. **A landscape logo in a portrait screen.** The logo takes 264 of 844 px (31%), with about 257 px of empty dust above and 194 px below. It reads as "centred by default". *Do:* anchor it (A), pair it (B), or use the official vertical logo (C).
4. **At 320x568 it holds up.** Logo, header and pill fit without overlap.

## Desktop
1. **The logo is too big for its frame.** 896x693 px at 1440x900 is 77% of the height, and only 7 px separate it from the pill (829 to 836). The pill looks stuck on, and the dust has no room to be seen. *Do:* cap the logo near 60% of the height or move it off centre.
2. **It does not scale with the screen.** At 1920x1080 the logo hits its 896 px cap: 62% of the width at 1440, 47% at 1920.
3. **Everything is on one centred axis** (logo, halo, pill), so wide screens gain only empty sides. *Do:* use the width: logo and kit (B), logo and index (C), logo and dust (A).
4. **The pill is tiny.** 268x44 px beside an 896 px logo reads as a cookie notice, not as the current release.

## Order of work, whichever option wins
Fix phone landscape, then the 7 px desktop gap, then mask the dust and remove halo and fog, then show the kit.

## Four options for the first screen

Real page, dust, logo, fonts and photos, with CSS/DOM injected by `opciones.js` (`node opciones.js A m d`; add `C=1` to measure contrast). Checks at 320, 844x390, 768 and 1920 are in `pruebas/`; some predate the last dust-mask tweak. In every option S23 gets its own gold (#F2B705), and the halo and front fog go. Build cost is a relative size, and performance impact is an estimate: none of this has been built.

### A. La barra abajo
**Idea:** the header moves to the bottom, under the thumb. The logo rests on it like a sign on a wall and the dust rises above.
- **Phone:** badge, large Instagram button and menu at the bottom; S23 line just above; logo at 358 px wide.
- **Desktop:** the same bar at the bottom, logo low and left, dust upper right, S23 on the logo's baseline.
- **For:** closest to what the client asked for. Instagram becomes the easiest tap. Lowest logo contrast sampled 8.2:1.
- **Against:** still does not say what CGA is. The bar needs a rule for scrolling (stay at the bottom on phone, go to the top on desktop). It clashes with the existing bottom reminder bar for upcoming garments, and the Instagram hover posts must open upwards. Test with Safari's own bottom toolbar.
- **Cost:** medium, because the header is shared by every page. Performance: neutral.

### B. Sale del polvo (recommended)
**Idea:** the dust takes the colour of what can be ordered now, and the kit comes out of it. Black garments get their outline from the gold behind them.
- **Phone:** logo on top (336 px wide), rashguard and short whole below, S23 link at the bottom.
- **Desktop:** logo left, kit right, dust only behind the kit.
- **For:** answers "what is this?" in one look and keeps dust and logo. Uses the accent-per-release idea the site already has: the next release changes the colour. The Instagram button stands out. Lowest logo contrast sampled 7.7:1.
- **Against:** the logo shares the stage, and on desktop drops from 896 to 554 px wide. Instagram stays at the top on phone. With no kit available it needs a fallback (A works). Gold replaces khaki in the hero and button, which the client must approve. Decide whether the gold covers the whole home page, so the button does not change colour on scroll.
- **Cost:** medium. Two cutouts to load (71 KB and 64 KB at 1200x1500), so they need responsive sizes and priority; LCP must be measured on 4G. The dust needs its own colour variable: the mockup uses a deeper gold (#c08a24) because pure #F2B705 turned lemon and greenish.

### C. El vertical
**Idea:** use the official vertical logo, which is made for a portrait screen. On desktop the menu stops being a bar and becomes the content.
- **Phone:** the logo fills the screen (358x579 px) with dimmed dust behind; the header has no bar or badge.
- **Desktop:** full-height logo on the left, the six sections as large type on the right, Instagram and S23 below. The header would return on scroll.
- **For:** the most poster-like, and the biggest logo of all on phone. No new images.
- **Against:** it enlarges "SINCE 2021", a year the brand guide lists as unconfirmed (it is already small in the badge): **confirm before choosing**. Weakest contrast: lowest pixel 3.4:1 behind the phone logo and 3.0:1 behind the desktop index. That passes for large type, but it is under the 4.5:1 target, so the dust would need dimming further. Shows no clothing.
- **Cost:** medium. Performance: neutral.

### D. Puesto (challenges the brief: no dust)
**Idea:** the logo is seen where it belongs, on someone's back. The shirt already carries the motto, so no slogan is laid on top.
- **Phone:** whole photo, then logo, "Ropa de jiu-jitsu y de calle.", a full-width Instagram button and the S23 link.
- **Desktop:** logo, line and actions on the left; whole photo flush right.
- **Why bring a sentence back:** the client removed slogans. This is not one: it says what CGA is, in six words.
- **Trade-off:** clearest for a stranger and the most human, but it drops the dust the client asked for, the logo shrinks to 144 px on phone, and the split layout is more common. The photo is street, not tatami, and the shirt is not the S23 kit advertised beside it.
- **Cost:** small to medium. No WebGL, but the photo becomes the LCP element. The file is 926 px wide: enough here, soft on large high-density screens.

## Recommendation
**B, with A as the state when no kit is available.** B is the only one that keeps both things the client asked for and also shows what CGA makes. It fixes the biggest problem (points 1 and 2 of the critique) and the camouflaged button together. Its weak spot is Instagram at the top on phone. If following matters more than keeping the header where it is, add A's bottom bar to B on phone as a second step; that combination has not been mocked up.
