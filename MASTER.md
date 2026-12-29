# Design system: nareshbabu.m portfolio

Single source of truth for `index.html`. Every colour, face, duration and radius in the page is a token from here.

## Theses

**Visual.** A graphite studio with a paper twin on a pull-cord, where the four services are brass-plated shop doors you open and the work behind each is shown as the delivery slips and pipelines of a running store, set in Sora (display), Inter (body) and JetBrains Mono (tags and figures).

- Colour: dark graphite ground `#0F1110` with warm ink `#EFEDE6`; the light twin is paper `#F4F2EC` with ink `#161816`. Brass `#D9A441` marks the action (plaques, the primary arrow, links). Emerald `#3FC89A` marks the one live state the page has: available for work. Door colours (blue, charcoal, sage, terracotta) identify the four services and nothing else.
- Type: Sora for display, kept from the current brand: geometric and round-shouldered, which matches the tactile objects. Inter for reading. JetBrains Mono only on tags, dates, figures and the clock (shelf-tag material).
- Spacing: airy. 8px base; sections 96 to 128px apart; one 1200px column with a `clamp(16px, 4vw, 40px)` gutter; reading measure 60ch.
- Components: pill buttons, 24px card radius, hairline borders on surfaces; shadows only on the objects (notepad, doors, flipped card).
- First screen: "Hi, I'm Naresh. I am a [notepad flipping through four roles]", the portrait card with the "My skills card" flip to the 3D logo spheres, the live Chennai clock in the nav, the status strip (available, remote-first, see the doors). On a phone: the notepad stays whole under the headline, the portrait drops below the buttons.

**Interaction.** Objects move like objects: the cord springs (420ms), the notepad page flips over its rings (620ms), a door swings on its hinge in perspective (620ms) and the darkness behind it walks you into the service page (900ms); everything else is fast and dry (hover 150ms, UI 280ms, reveals 500ms once), and under reduced motion every object moment becomes a crossfade.

- Hover: doors open 16° with light in the gap, siblings dim; buttons move their arrow 3px; cards lift 2px. No scale above 1.02.
- Scroll: one-time fade-up reveals; stacked project cards; the timeline counter follows the entries. No parallax, no scroll-jacking.
- Forbidden: cursor followers, particles, gradient text, glass panels, blurred blobs, infinite decorative loops, animating layout properties.
- The one motion: click a door. It swings open, the dark room behind it grows to fill the screen, and the service page is already standing there when the dark fades. Reduced motion: the panel crossfades to open and the page fades in.

Allowed patterns (from the reference the user brought): mono caps eyebrows and tags, hairline rules, a live local-time pill, a status line with a dot, a "See the doors" cue at the foot of the hero, a periodic notepad flip (paused on hover, crossfade under reduced motion), sunburst rays behind the timeline year, a brass sheen on plaque hover.

Set aside: terminal-green DevOps page; blank white résumé; server rack; cloud console. Kept: the running shop and its paperwork.

## Tokens

| Token | Dark | Light |
|---|---|---|
| `--bg` | #0F1110 | #F4F2EC |
| `--bg-2` | #151817 | #ECE9E1 |
| `--surface` | #1B1E1D | #FFFFFF |
| `--raised` | #222625 | #FBFAF6 |
| `--ink` | #EFEDE6 | #161816 |
| `--muted` | #A6A59C | #5C5F5B |
| `--line` | #2A2E2C | #DBD8CE |
| `--line-2` | #383D3A | #C9C5B9 |
| `--brass` | #D9A441 | #9A6A0E |
| `--brass-2` | #F1C76A | #D9A441 |
| `--signal` | #3FC89A | #167A5A |
| `--door-blue` | #3E6FD9 | same |
| `--door-char` | #2A2D31 | same |
| `--door-sage` | #9DBF98 | same |
| `--door-orange` | #E0763A | same |

Type scale (fluid): display-xl `clamp(2.6rem, 6vw, 5rem)`, display `clamp(2rem, 4.2vw, 3.2rem)`, h3 `1.5rem`, body `1.0625rem` / 1.6, small `0.9rem`, tag `0.74rem` mono caps, tracking 0.1em.

Spacing: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Radii: 12 (small), 24 (card), 999 (pill). Shadows: `--shadow-object: 0 24px 60px rgb(0 0 0 / .45)` dark, `.18` light.

Motion: `--dur-fast 150ms`, `--dur-ui 280ms`, `--dur-reveal 500ms`, `--dur-object 620ms`, `--dur-enter 900ms`; easings `--ease-out cubic-bezier(.2,.7,.2,1)`, `--ease-in cubic-bezier(.4,0,1,1)`, `--ease-spring cubic-bezier(.34,1.56,.64,1)`. Exit is always shorter and opacity-only.

Dials sent to ui-ux-pro-max: variance 6 (asymmetric hero, centred structure), motion 7 (choreographed object moments), density 3 (airy). Its proposal (App Shell pattern, indigo palette, Archivo/Space Grotesk) was dropped against the theses; its checklist and the 300 to 450ms stagger range were kept.
