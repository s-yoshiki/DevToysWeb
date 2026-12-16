---
name: devtoys-interface-design
description: Design and review UI for DevToysWeb, a bilingual (ja/en) IDE-style developer-tool website. Use when adding or changing tool workspaces, shared UI primitives, CSS Modules, design tokens in globals.css, or when asked to polish, audit, or review the look and feel. Not for marketing or landing-page work.
---

# DevToysWeb Interface Design

Craft rules for this repository's UI. Adapted from
[interface-design](https://github.com/Dammyjay93/interface-design) (MIT, Damola Akinleye) and the
restraint principles of [taste-skill-classics](https://github.com/Leonxlnx/taste-skill-classics)
(MIT, Leonxlnx). The product decisions live in `.interface-design/system.md`; read it first and
hold to it. Architecture context: `docs/adr/0005-ide-style-workspace.md`,
`0006-css-modules-base-ui.md`, `0009-design-skills-and-polish.md`.

## Who and what

A developer mid-task, usually pasting something in, transforming it, and copying it out. The focal
element of every tool screen is the **input → output pair**. Everything else (title, guide, options,
status) is demoted. The feel is a calm, dense workbench, not a brochure: tight padding, flat panes,
one accent.

## Hard constraints (override any generic design advice)

- CSS Modules next to the component + tokens in `apps/web/src/app/globals.css`. No Tailwind, no new
  styling dependency. Use `components/ui/` (Base UI wrappers) before hand-rolling a control.
- Bind to semantic tokens (`--surface`, `--border`, `--text-muted`, `--accent`, `--space-*`,
  `--radius-*`, `--duration-fast`, `--ease-out`). No raw hex or ad-hoc px in modules. If a value
  repeats, add a token.
- Depth strategy is **borders only** (flat editor panes). No decorative shadows, gradients, or
  second accent colour. Shadows are reserved for floating layers (menus, dialogs, tooltips).
- Dark mode is the same hierarchy with inverted values; keep one hue and shift lightness.
- Every user-facing string exists in ja and en (`i18n/dictionaries.ts`). Japanese text is wider and
  has no spaces: check wrapping at narrow widths.
- Pre-rendered HTML must match first client render: no random or time-based values in initial UI.
- No landing-page motifs: no hero sections, scroll-driven animation, GSAP, parallax, bento grids.

## Hierarchy

- Lever order: weight and colour first, size second. Use the text tiers `--text` (values/content),
  `--text-muted` (labels/meta). Do not invent a third grey.
- Type scale is the existing `--font-size-*` tokens; do not add sizes between them.
- Dynamic numbers (counts, positions, sizes, timers) get `font-variant-numeric: tabular-nums`.
- Headings: `text-wrap: balance`; descriptions and guides: `text-wrap: pretty`.
- Prefer spacing and tone shifts over extra borders or dividers inside a pane.

## Controls and states

- Native element first, then a Base UI wrapper, hand-roll last (needs full keyboard/ARIA contract).
- Every interactive element has default, hover, active, focus-visible, disabled. Data views have
  loading, empty, and error. Errors go through the shared error banner / `StatusBar`.
- Hit area: icon buttons that are visually small must still be reachable on touch (≥ 40px at
  coarse pointers).
- Nested radii are concentric: outer = inner + padding.

## Motion

Tools are used hundreds of times a day. Motion is feedback, never decoration.

- Only `transform`/`opacity`/colour; never `transition: all`; name the properties.
- Durations: press 100–160ms (`--duration-fast`), popovers/menus ≤ 200ms, dialogs ≤ 250ms.
- Easing: `--ease-out` for enter and interaction. Never ease-in. Never animate from `scale(0)`.
- Press feedback: `scale(0.97)` on `:active` for buttons. No animation on keyboard-driven actions.
- Everything must collapse under `prefers-reduced-motion` (already global in `globals.css`).

## Workflow

1. Read the nearest component and `.interface-design/system.md`.
2. State briefly: focal element, which tokens, which states. If you can't say why, you defaulted.
3. Implement with existing primitives; extract a component on the second real reuse.
4. Run the checks: **squint** (hierarchy survives blur, no harsh lines), **token** (no raw values),
   **swap** (would a generic dashboard template look the same here? where yes, you defaulted).
5. Verify per `AGENTS.md`: `/ja/` and `/en/`, one tool route, mobile and desktop widths, light and
   dark; then `pnpm --filter @repo/web typecheck` and `pnpm lint`.
6. If a decision changes the system, update `.interface-design/system.md` and add an ADR.

## Review checklist (use for "review/audit the UI")

- Is the input/output pair the unmistakable focal point? Is chrome quieter than content?
- Any raw colour, px, or duration that should be a token? Any `transition: all`?
- Any second accent, decorative gradient/shadow, or border-on-border stacking?
- States complete? Reduced motion respected? ja and en both fit?
- Dark mode: borders carry structure, semantic colours still ≥ 4.5:1.
