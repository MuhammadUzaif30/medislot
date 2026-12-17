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

## 6. Landing hero: "everything falls into its slot"
A pinned stage (about 425vh of scroll, GSAP ScrollTrigger + Lenis) on every screen size. Type and photos move with the scroll position, forwards and backwards. Background is sand-50; there is no full-screen photo.

1. **Opening:** "Your doctor, *on your schedule*" in huge Fraunces, with 8 photos fanning out from the middle and then drifting gently. They lean away from the mouse. The full stop is a coral dot. Buttons: Find a doctor, Skip intro.
2. **Fly-past:** photos rush past the visitor and the dot grows until it fills the screen. A teal-950 disc grows inside it, so the screen ends up dark.
3. **Specialities:** the six names slide across in three tilted rows, in alternating directions, with pill-shaped photos between them.
4. **The slot:** the dark shrinks back into the coral dot, which lands in a calendar as the booked 14:30 slot, while the 8 photos tumble into the slots around it. "Everything falls into its *slot*." Buttons: Book an appointment, Browse specialities.

- **Files:** `hero-content.js` (photos, positions, rows, calendar), `hero-timeline.js` (all movement), `HeroScroll.jsx` (markup).
- **Photos:** originals and sources in `assets-raw/collage/`; `npm run collage` crops them into `frontend/public/collage/`.
- **Performance:** transform and opacity only, and no layout shift. Photos are laid out large and scaled down, so they stay sharp.
- **Reduced motion:** a still version with the headline, buttons and a photo grid.
- The moving rows, calendar and photos are decorative and hidden from screen readers.

**Navbar:** a floating sand-50 bar with a 16px radius, hairline border and soft shadow, inset from the screen edges. A highlight glides between links. On the landing page it slides away while scrolling down and returns on the way up.

**Hospital photos:** `assets-raw/hero/angle-*.jpg` are the originals (never edit or delete). The app no longer uses them.

## 7. Landing sections (after the hero)
1. **Specialities**: 6 tiles, each with a custom line icon, the name and a doctor count. Clicking a tile filters /doctors.
   - The tiles start face down and turn over in a wave on first view, then the icons draw themselves.
   - Pointing at a tile slides a photo in from the side the pointer came from, starts the icon's own small movement and brings up its doctors' portraits. Keyboard focus does the same.
   - On phones it's a horizontal scroll strip, and the tile you swipe to opens by itself.
   - With reduced motion the tiles are already face up and the photo simply appears.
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
- **/login and /register:** form on one side, an animated teal-950 panel on the other (on top on phones). The form drives the panel:
  - photos float around an empty calendar, and each correctly filled field drops its share of them into their slots;
  - while the password field has focus the photos turn their backs ("No *peeking.*");
  - the headline changes with progress, and on /register greets the visitor by first name;
  - when every field is right the coral slot is booked; a refused login rattles the calendar;
  - after logging in, the coral slot bursts open over the next page.
  - The panel is decorative and hidden from screen readers. With reduced motion, photos move to their slots instantly and the rest is off.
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
