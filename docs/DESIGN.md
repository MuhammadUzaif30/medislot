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

**Two versions** (copy, progress rail and "Skip intro" are the same in both):
- **Flight** (at least 768px wide and 5:4 or wider): one continuous drone shot scrubbed by the scroll position, forwards and backwards, with no fades between scenes. It flies from the city view (angle-0) to the courtyard side (angle-1) and round to the corner (angle-2), then keeps pushing in on the sharp angle-2 photo towards the entrance. Scenes 3 and 4 align right here, because the entrance ends up on the left.
  - `npm run hero:flight` (`scripts/process-flight.mjs`, needs ffmpeg) joins the clips in `assets-raw/hero/video/` into `frontend/public/hero/flight.{mp4,webm}`.
  - The video downloads after the first photo has loaded. If it fails, the hero stays on its photos.
- **Crossfade** (portrait screens, phones and data-saver visitors): one photo per scene, as described below. No video is downloaded.

**Behaviour:**
- A full-viewport section pinned with GSAP ScrollTrigger for about 500vh of scroll, with Lenis smooth scrolling.
- Crossfade: 5 scenes, one per image. Within each scene the image does a slow Ken Burns zoom (scale 1.0 → 1.14) and drifts toward its focus point.
- Crossfade: in the last ~18% of each scene, it crossfades into the next image (a slight blur 0 → 4px on the outgoing image) while the text swaps.
- The scene config is data-driven, e.g. `{ id, image, video?, focus: {x, y}, mobileFocus: {x, y}, align, eyebrow, title, body, cta? }`. A scene with `video` scrubs `video.currentTime` instead of the zoom, so clips can be dropped in later with no rewrite.
- **Text:**
  - Sits on a soft gradient scrim (ink-900 at 55% → 0) on the side it's aligned to, never a heavy box.
  - Title in Fraunces in sand-50, body in Hanken in sand-100.
  - Lines reveal with an 8px rise and staggered words for the title.
- A thin progress rail with 5 ticks sits on the right edge, showing the current scene.
- A "Skip intro" link is keyboard-focusable and jumps past the hero.
- **Performance:**
  - preload `angle-0` (`fetchpriority="high"`, it's the LCP image);
  - lazy-load the rest once the hero mounts;
  - choose the image width from the viewport;
  - render no layout shift.
- **Reduced motion:** a static `angle-0` with the scene-0 copy and CTA; the other scene texts follow as normal stacked sections.

| Scene | Image | focus (x, y) | mobileFocus | align | Copy |
|---|---|---|---|---|---|
| 0 | angle-0 (far city) | 0.65, 0.60 | 0.68, 0.62 | left, top (over the sky) | eyebrow: "Doctor appointments, simplified" · title: **MediSlot** · body: "Your doctor, *on your schedule*. Book trusted specialists in under a minute." |
| 1 | angle-1 (courtyard side) | 0.50, 0.55 | 0.52, 0.55 | left | title: "Find the right specialist" · body: "Six specialities. Verified doctors. Filter in one tap." |
| 2 | angle-2 (orbit) | 0.55, 0.55 | 0.55, 0.55 | right | title: "Real availability, no phone calls" · body: "See every open slot for the week and pick the one that fits your day." |
| 3 | angle-3 (main entrance) | 0.45, 0.60 | 0.42, 0.60 | left | title: "Book in seconds. Pay securely." · body: "Confirm your slot and pay online with Stripe — now or later from your appointments." |
| 4 | angle-4 (entrance close) | 0.45, 0.55 | 0.45, 0.58 | left, bottom | title: "We're ready when you are." · CTA primary: **Book an appointment** → /doctors · secondary: Browse specialities → #specialities |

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
