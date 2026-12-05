# Design: Baseerah (بَصيرة)

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: modern-minimal
- Shape of the first page: Workbench (Workspace shell, Landing Counter hero, Manager Intake & Shortlist views)
- Theme: Cobalt (`cobalt`, dealt 2/3, seed `bilingual-technical-hiring-assistant-0cf0·8a56c73d·2026-12-05·r0`, draw `595c64`)
- Axes: light 98.5 / grotesk-sans (Familjen Grotesk + IBM Plex Sans / Arabic) / cool 256 · posture: restrained

## Tokens
`src/tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: oklch(98.6% 0.005 250); --color-paper-2: oklch(96.2% 0.008 252); --color-paper-3: oklch(93% 0.011 252);
  --color-ink: oklch(21% 0.028 262); --color-ink-2: oklch(36% 0.022 260); --color-muted: oklch(50% 0.018 258);
  --color-rule: oklch(90% 0.009 252); --color-rule-2: oklch(83% 0.012 252);
  --color-accent: oklch(52% 0.19 258); --color-accent-ink: oklch(98.6% 0.005 250); --color-focus: oklch(52% 0.19 258);
  --color-error: oklch(50% 0.19 27); --color-success: oklch(46% 0.12 150); --color-warning: oklch(47% 0.13 68);
  --font-display: 'Familjen Grotesk', 'IBM Plex Sans Arabic', system-ui, sans-serif;
  --font-body: 'IBM Plex Sans', 'IBM Plex Sans Arabic', system-ui, sans-serif;
  --font-arabic: 'IBM Plex Sans Arabic', 'IBM Plex Sans', system-ui, sans-serif;
  --font-outlier: 'JetBrains Mono', ui-monospace, monospace;
  --radius-card: 8px; --radius-input: 6px; --radius-pill: 999px; --rule-hair: 1px; --shadow-card: 0 1px 2px oklch(21% 0.028 262 / 0.06);
}
```
The spacing scale, type scale, easings (`--dur-micro: 120ms`, `--dur-short: 220ms`, `--dur-long: 420ms`) and RGB channel helpers (`--primary-*`, `--ink-*`, `--accent-*`) live in `src/tokens.css`.

## Controls
- Primary (`.btn-primary`): electric cobalt fill (`var(--color-accent)`) · 6px radius (`var(--radius-input)`) · `min-height: 44px` · keycap bottom edge (`--shadow-key-accent`), sinks 1px on `:active`
- Secondary (`.btn-secondary`): crisp paper keycap (`var(--color-key-face)`) with 1px `--color-rule-2` border · 6px radius · `min-height: 44px` · `--shadow-key`
- Inputs & Cards (`.input-field`, `.card`, `.panel-cut`): cool paper surface (`var(--color-paper)`) · 6px / cut-corner bevel (`--cut-l: 16px`) · 1px `--color-rule` hairline · `--shadow-card`

## Motion
- Character: brisk and exact; keycaps travel 1px over `--dur-micro` with `--ease-out`, loading shimmer runs over `--dur-long`; under `prefers-reduced-motion: reduce` everything resolves immediately.

## Bilingual RTL / LTR Rules
- English (`[dir='ltr']`): `Familjen Grotesk` (`--tracking-display: -0.028em`) for heads, `IBM Plex Sans` for body.
- Arabic (`[dir='rtl']`): `IBM Plex Sans Arabic` (`var(--font-arabic)`) for both display and body with `letter-spacing: 0` (zero tracking distortion) and logical inline margins/paddings.
- Data & Code (`JetBrains Mono`): forced `direction: ltr` with `font-variant-numeric: tabular-nums`.

## Exports
`src/tokens.css` in this project. Tailwind, DTCG or shadcn blocks are added here on request, per `export-formats.md`.