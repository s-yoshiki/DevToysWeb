# DevToysWeb design system

Read by the `devtoys-interface-design` skill. Values are the source of truth in
`apps/web/src/app/globals.css`; this file records the intent behind them.

## Direction

A calm, dense developer workbench in the spirit of a code editor's editing area (ADR 0005). Cool
blue-grey neutrals, one indigo accent, flat panes. Quiet structure: the input/output pair leads.

- Domain: editor tab, gutter, status bar, diff, snippet, clipboard, terminal, regex, hash.
- Signature: the tool tab + status bar frame (`WorkspaceShell`, `StatusBar`) in the same position on
  every tool, so state is always found in the same place.
- Navigation (ADR 0012): home is search, favorites, recents, then a dense list per group; the sidebar
  opens only the current group. Cards with descriptions are for search results and group pages.
- Icons: lucide line icons only, muted until hover or active. No emoji as interface icons.
- Narrow screens: two-pane tools switch panes with tabs (`PaneGrid tabs`) instead of stacking.
- Rejected defaults: card-per-section dashboards, hero headers, gradient/glow accents.

## Depth and spacing

- Depth: borders only inside the workspace; shadows only for floating layers.
- Base unit 4px (`--space-1`…`--space-12`). Workbench density: 8–12px pane padding, 24px rows.
- Radius scale: `--radius-sm` 6 (inputs/buttons in dense bars) · `--radius-md` 8 (panes) ·
  `--radius-xl` 12 (dialogs).

## Type

- System sans (Japanese fallbacks) and system mono; no web fonts (static export, performance).
- Tiers: content `--text` 500–600, labels `--text-muted` 400–500. Scale: `--font-size-xs…xl`.
- Numbers: tabular. Headings balance, prose pretty.

## Motion

- `--duration-fast` 140ms with `--ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`).
- Buttons press at `scale(0.97)`. No entrance animation on tool content.

## Colour

- Accent used for primary action, focus ring, selection only (~10% of the surface).
- Status colours (`--destructive`, `--success`, `--warning`) clear 4.5:1 on all surfaces.
