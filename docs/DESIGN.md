# MediSlot: design guide

## 1. Direction
Calm, premium and trustworthy, like a well-run private hospital, not a startup template.
Warm sand backgrounds, deep teal as the brand colour, and an editorial serif for headings paired with a precise grotesk for UI.
Generous whitespace, few colours and confident typography. Photography from the hero carries the emotion; the UI stays quiet.

## 2. Typography (self-host with @fontsource)
| Role | Font | Use |
|---|---|---|
| Display / headings | **Fraunces** (variable; use `opsz` and `SOFT` axes, weights 400–600) | Hero title, page titles, section headings, big numbers |
| UI / body | **Hanken Grotesk** (400, 500, 600) | Body, buttons, labels, tables, nav |

- **Banned:** Inter, Roboto, Poppins, Montserrat, Open Sans, Lato, Space Grotesk, Nunito, plain system-ui as the main font.
- **Scale (desktop):** hero title `clamp(64px, 9vw, 144px)`, Fraunces 500, tracking −0.03em, line-height 0.95. H1 56, H2 40, H3 28 (Fraunces). Body 17/1.6, small 14, labels 13 uppercase with +0.08em tracking (Hanken 600).
- Headings use Fraunces with `font-variation-settings: "SOFT" 50, "opsz" 96` (large) or `"opsz" 36` (small).
- Use an italic Fraunces word for emphasis inside headings, sparingly (e.g. "Your doctor, *on your schedule*.").
- Numbers in tables and dashboards: `font-variant-numeric: tabular-nums`.
- Max text width is 65ch. Use real typographic quotes and en/em dashes.

## 3. Colour tokens (Tailwind theme)
| Token | Hex | Use |
|---|---|---|
| teal-950 | #072B2A | darkest text on light, footer bg |
| teal-800 | #0E4F4C | primary buttons, links |
| teal-600 | #16726D | hover, active, focus ring |
| teal-300 | #86C7C0 | accents on dark backgrounds |
| teal-50 | #E8F4F2 | selected and tint backgrounds |
| sand-50 | #FBF8F3 | page background |
| sand-100 | #F3ECE1 | cards and section bands |
| sand-200 | #E6DAC6 | borders and dividers |
| sand-500 | #B79B74 | muted decorative accents |
| ink-900 | #142120 | body text |
| ink-600 | #4B5A58 | secondary text |
| ink-400 | #85928F | placeholder and disabled |
| coral-500 | #D9653F | one warm accent: main CTA highlight and key badges (use rarely) |
| success | #2F7D55 · warning #B7791F · danger #B83B35 | statuses |

- Status badges: **booked** = teal tint, **paid** = success tint, **cancelled** = danger tint, **completed** = ink tint. Each badge has a text label too, never colour alone.
- Check AA contrast for every text/background pair.

## 4. Layout and components
- 12-column grid, max width 1240px, side padding 24 (mobile) / 48 (desktop). Spacing scale 4/8/12/16/24/32/48/64/96/128.
- **Radius:** 10 for inputs and buttons, 16 for cards, 24 for large panels. Borders are 1px sand-200.
- **Shadows:** very soft and warm (`0 1px 2px rgb(20 33 32 / .04), 0 8px 24px rgb(20 33 32 / .06)`).
- **Buttons:** primary is teal-800 with sand-50 text. Secondary is outlined teal. Ghost is used for tertiary actions. Height 48 (44 min on mobile). The press state scales to 0.98.
- **Inputs:** floating or top labels, helper or error text below in danger colour with an icon. Focus ring is 2px teal-600 with an offset.
- **Icons:** Lucide only, stroke 1.5, size 20/24. No emoji anywhere.
- **Doctor cards:** portrait image on top (4:5, rounded 12), name in Fraunces 22, speciality label, experience and fee row, and an availability dot with text. Hover lifts by 4px and zooms the image slightly.
- **Empty, loading and error states:** each has a designed state. Skeletons use a subtle shimmer in sand-100/200. Empty states get a short helpful line and an action.
- **Toasts:** bottom-right, sand-50 background with a teal left border, auto-dismiss after 4s, `role="status"`.

## 5. Motion
- **Tokens:** fast 180ms, base 320ms, slow 650ms. Ease `cubic-bezier(0.22, 1, 0.36, 1)`. No bounce or spring overshoot.
- **Page transitions:** fade + 8px rise (Framer Motion `AnimatePresence`).
- **Lists:** stagger children by 40ms on first view, once only.
- **Scroll reveals:** sections fade up 24px when 20% visible, once.
- **Numbers:** dashboard stats count up over 900ms on mount.
- **Slot picker:** the selected slot morphs with a shared `layoutId` highlight. The date strip scrolls horizontally with snap.
- Animate only `transform` and `opacity`.
- With `prefers-reduced-motion: reduce`, disable smooth scroll and ScrollTrigger scrubbing and use instant fades.

## 6. Hero scroll scene (landing page)
**Assets:** `assets-raw/hero/angle-0.jpg` … `angle-4.jpg` (2K JPGs of the same hospital).
`npm run hero` (`scripts/process-hero.mjs`, using sharp) outputs AVIF + WebP at widths 960, 1600 and 2560 to `frontend/public/hero/`. It never modifies the originals.

**Two versions** (copy, timeline and "Skip intro" are the same in both):
- **Flight** (at least 768px wide and 5:4 or wider): one continuous drone shot that follows the scroll position, forwards and backwards, with no fades. It flies from the city view (angle-0) to the courtyard side (angle-1) and round to the corner (angle-2), where the hero ends.
  - It is a flipbook, not a video: `npm run hero:flight` (`scripts/process-flight.mjs`, needs ffmpeg) cuts the clips in `assets-raw/hero/video/` into 191 frames, evenly spaced by distance travelled, and packs them into `frontend/public/hero/flight.bin`. `flipbook.js` draws them on a canvas and blends neighbours, so every screen refresh shows a new picture.
  - It downloads after the first photo has loaded and can be used once every 8th frame has arrived. If it fails, the hero stays on its photo.
- **Crossfade** (portrait screens, phones and data-saver visitors): one photo per scene with a slow zoom (1.0 → 1.14) and a crossfade over the last ~18%. The flight is not downloaded.

**Behaviour:**
- A full-viewport section pinned with GSAP ScrollTrigger for about 440vh of scroll, with Lenis smooth scrolling. The timeline follows Lenis directly, with no second smoothing.
- The scene list is data-driven (`hero-scenes.js`); each scene has its own composition in `HeroCopy.jsx`.
- **Text:**
  - Display type in Fraunces, sand-50, with the key phrase in teal-300 italics. Body in Hanken, sand-100.
  - Lines slide up from behind an invisible edge (950ms, staggered) when their scene arrives and carry on up (300ms) when it leaves. Scrolling back reverses this. Copy drifts up slightly with the scroll.
  - Sits on teal-950 shading that fades out across the picture, never a box.
- A timeline along the bottom names the 4 scenes; each line fills as its part plays, and clicking one goes there.
- A "Skip intro" link is keyboard-focusable and jumps past the hero.
- **Performance:** preload `angle-0` (`fetchpriority="high"`), load everything else after it, choose the image width from the viewport, and render no layout shift.
- **Reduced motion:** a static `angle-0` with the scene-0 copy and CTA; the other scene texts follow as normal stacked sections.

| Scene | Photo (crossfade) | Composition |
|---|---|---|
| 0 Welcome | angle-0 | **MediSlot** as a wordmark across the page, rising letter by letter · "Your doctor, *on your schedule*." · button: Find a doctor |
| 1 Specialists | angle-1 | "Find the right …", where scrolling rolls through the six specialities · "Six specialities. Verified doctors. Filter in one tap." |
| 2 Availability | angle-2 | "Real availability, *no phone calls*" beside a booking card that picks a time and confirms as you scroll (decorative, hidden from screen readers) |
| 3 Book | angle-4 | "We're ready when *you* are." · CTA primary: **Book an appointment** → /doctors · secondary: Browse specialities → #specialities |

The navbar is transparent with sand-50 text over the hero, and becomes a solid sand-50 bar with a hairline border after the hero.

## 7. Landing sections (after the hero)
1. **Specialities**: 6 tiles, each with a custom line icon, the name and a doctor count. It's a horizontal scroll strip on mobile. Clicking a tile filters /doctors.
2. **Top doctors**: 8 doctor cards and a "See all doctors" link.
3. **How it works**: 3 numbered steps (Choose → Book → Visit) with large Fraunces numerals and a thin connecting line that draws on scroll.
4. **Stats band**: teal-950 background with 3–4 count-up figures (doctors, specialities, appointments booked, average booking time).
5. **Testimonials**: 3 short quotes from fictional patients (first name + city), Fraunces italic quote marks. No photos of people.
6. **CTA panel**: sand-100 rounded panel with a strong line and a button.
7. **Footer**: teal-950, logo wordmark, links, contact, and "© MediSlot — a university project".

**Logo:** a wordmark "MediSlot" in Fraunces 600 with a small custom mark (a rounded square containing a simple slot/calendar notch). SVG, works on light and dark.

## 8. Other patient pages
- **/doctors:** speciality filter chips (sticky on scroll), a responsive grid of doctor cards, and unavailable doctors greyed out with a label.
- **/doctors/:id:** a large portrait and info card. Below it, the booking module:
  - a 7-day date strip;
  - a slot grid grouped by Morning / Afternoon / Evening;
  - a sticky summary bar with doctor, date, time, fee and a "Book" button;
  - a related-doctors row.
- **/login and /register:** split layout, a cropped `angle-4` image on one side and the form on the other (stacked on mobile).
- **/appointments:** list of cards with the status badge, plus **Pay online**, **Cancel** (with a confirm dialog) and **Pay** buttons. Show a success state after Stripe returns.
- **/profile:** view mode and edit mode, with avatar upload, crop preview and validation.

## 9. Admin and doctor panel (`admin/`)
- One login page with a role switch (Admin / Doctor).
- Layout: sidebar (teal-950, sand text, active item has a teal-300 bar), a top bar with page title and user menu, content on sand-50.
- **Dashboards:**
  - stat cards (Fraunces numbers, count-up);
  - an appointments-over-time area chart (Recharts, teal fill at 15%);
  - a latest-appointments list.
- **Tables:** comfortable row height 56, sticky header, status badges, row actions in a menu, empty and loading states, responsive (turns into cards on mobile).
- **Add doctor:** two-column form with an image dropzone and preview, inline validation, and a success toast.
- **Availability:** an accessible switch (`role="switch"`) with an optimistic update.

## 10. Quality bar before any UI phase is "done"
- [ ] Checked at 1440, 768 and 390 widths: no horizontal scroll, no overlap, no clipped text.
- [ ] Only Fraunces + Hanken Grotesk are used, and the type scale is respected.
- [ ] Only palette tokens are used (no ad-hoc hex values in components).
- [ ] Every interactive element is keyboard reachable with a visible focus state.
- [ ] Reduced motion is respected.
- [ ] No console errors or warnings, and `npm run build` passes.
- [ ] Loading, empty and error states exist for every data view.
