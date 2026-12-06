#!/usr/bin/env node
/**
 * render-docs-pdf.mjs
 * ------------------------------------------------------------------
 * Turns the Markdown / structured docs in `pitch-deck/` into ultra-clean,
 * Baseerah-styled A4 RTL PDFs using Playwright + system Chrome.
 *
 * Identity is derived strictly from DESIGN.md and src/tokens.css:
 *   paper / paper-2 surfaces, ink text, cobalt accent, graphite masthead,
 *   1px hairline rules, cut-corner (clip-path) header panels, and the new
 *   `assets/baseerah-eye-logo.png` (rendered white on the graphite masthead)
 *   embedded as a base64 data URI.
 *
 * Visual brand-book directives (in addition to plain Markdown):
 *   :::visual-swatches        -> real colored swatch cards (label/hex/role)
 *   :::visual-logo-showcase   -> logo on Paper + inverted on Graphite
 *   :::type-specimen          -> live Plex Arabic / Familjen / JetBrains specimen
 *   :::pagebreak              -> forced page break
 *   ![caption](assets/x.png)  -> embedded image (base64) with figcaption
 *
 * Fonts: IBM Plex Sans Arabic is embedded from `pitch-deck/fonts/*.woff2`
 * (arabic + latin subsets, weights 400/500/600/700) so Arabic renders
 * crisply with zero tofu, fully offline. Familjen Grotesk, IBM Plex Sans and
 * JetBrains Mono (variable woff2) are embedded too for the live type specimen.
 *
 * Usage:
 *   node pitch-deck/render-docs-pdf.mjs
 *   node pitch-deck/render-docs-pdf.mjs day-2-mvp.md day-3-branding.md
 *   node pitch-deck/render-docs-pdf.mjs pitch-deck/01-outline.md "pitch-deck/01-الأوتالين.pdf"
 */

import { readFile, writeFile, access } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PITCH_DIR = __dirname;
const ROOT = path.resolve(PITCH_DIR, '..');
const FONTS_DIR = path.join(PITCH_DIR, 'fonts');
// Prefer the new cobalt eye-logo shipped on the Brand Identity Board so the
// pitch-deck PDFs stay 100% consistent with `assets/baseerah-brand-identity-board.png`.
const EYE_LOGO_PATH = path.join(PITCH_DIR, 'assets', 'baseerah-eye-logo.png');
const LOGO_PATH = existsSync(EYE_LOGO_PATH)
  ? EYE_LOGO_PATH
  : path.join(ROOT, 'public', 'brand', 'baseerah-logo.png');
const CHROME = '/usr/bin/google-chrome';

// Registry of documents to render: source markdown -> output PDF + masthead title.
const DOCS = [
  {
    src: '01-outline.md',
    out: '01-الأوتالين.pdf',
    title: 'أوتالين عرض بَصيرة التقديمي',
  },
  {
    src: 'day-2-mvp.md',
    out: 'اليوم-2-ملخص-النسخة-الأولى.pdf',
    title: 'اليوم الثاني — ملخص النسخة الأولى',
  },
  {
    src: 'day-3-branding.md',
    out: 'اليوم-3-نظام-الهوية.pdf',
    title: 'نظام الهوية البصرية — اليوم الثالث',
  },
  {
    src: '02-design-system.md',
    out: '02-نظام-التصميم.pdf',
    title: 'نظام تصميم العرض التقديمي — بَصيرة',
  },
];

/* ----------------------------- utilities ----------------------------- */

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Inline formatting: escape, protect `code` spans, then bold. */
function inline(text) {
  let s = escapeHtml(text);
  const codes = [];
  // Protect <br> variants (escaped by escapeHtml) so table cells can break lines.
  const brs = [];
  s = s.replace(/&lt;br\s*\/?&gt;/g, () => {
    brs.push('<br />');
    return `\u0001${brs.length - 1}\u0001`;
  });
  s = s.replace(/`([^`]+)`/g, (_m, c) => {
    codes.push(c);
    return `\u0000${codes.length - 1}\u0000`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\u0000(\d+)\u0000/g, (_m, i) => `<code>${codes[+i]}</code>`);
  s = s.replace(/\u0001(\d+)\u0001/g, (_m, i) => brs[+i]);
  return s;
}

function isTableSep(line) {
  return /^\s*\|?[\s:|-]+\|?\s*$/.test(line) && line.includes('-');
}

function splitRow(line) {
  let l = line.trim();
  if (l.startsWith('|')) l = l.slice(1);
  if (l.endsWith('|')) l = l.slice(0, -1);
  return l.split('|').map((c) => c.trim());
}

/* ------------------------- visual directives ------------------------- */

/** Render a `:::visual-swatches` block into real colored swatch cards. */
function renderSwatches(body) {
  const cards = [];
  for (const raw of body) {
    const line = raw.trim();
    if (!line) continue;
    const parts = line.split('|').map((s) => s.trim());
    const [label, color, value, role] = parts;
    if (!label || !color) continue;
    const isLight = /paper|wash|key-face|face/i.test(label);
    const shown = value && value !== color ? value : color;
    cards.push(
      `<div class="swatch">` +
        `<div class="chip${isLight ? ' chip-light' : ''}" style="background:${color}"></div>` +
        `<div class="sw-meta">` +
        `<span class="sw-label">${inline(label)}</span>` +
        `<span class="sw-val">${inline(shown)}</span>` +
        (role ? `<span class="sw-role">${inline(role)}</span>` : '') +
        `</div></div>`,
    );
  }
  return `<div class="swatch-grid">${cards.join('')}</div>`;
}

/** Render a `:::visual-logo-showcase` block (logo on Paper + inverted on Graphite). */
function renderLogoShowcase(ctx) {
  const L = ctx.logoUri || '';
  return (
    `<div class="logo-showcase">` +
    `<div class="logo-panel on-paper">` +
    `<div class="logo-box"><img src="${L}" alt="Baseerah eye logo" /></div>` +
    `<div class="logo-cap"><strong>Brand</strong><span>الرمز على الورق — --color-paper</span></div>` +
    `</div>` +
    `<div class="logo-panel on-graphite">` +
    `<div class="logo-box"><img class="inv" src="${L}" alt="Baseerah eye logo inverted" /></div>` +
    `<div class="logo-cap"><strong>Brand light</strong><span>الرمز معكوسًا على الجرافيت — --color-graphite</span></div>` +
    `</div>` +
    `</div>`
  );
}

/** Render a live `:::type-specimen` box (Plex Arabic + Familjen Grotesk + JetBrains Mono). */
function renderTypeSpecimen() {
  return (
    `<div class="type-specimen">` +
    `<div class="ts-row"><div class="ts-tag">IBM Plex Sans Arabic · 700 · Display</div>` +
    `<div class="ts-sample ts-arabic" style="font-weight:700;font-size:29px;line-height:1.15">بَصيرة مساعدك الذكي في التوظيف التقني</div></div>` +
    `<div class="ts-row"><div class="ts-tag">IBM Plex Sans Arabic · 600 · عناوين</div>` +
    `<div class="ts-sample ts-arabic" style="font-weight:600;font-size:21px">نظام الهوية البصرية — اليوم الثالث</div></div>` +
    `<div class="ts-row"><div class="ts-tag">IBM Plex Sans Arabic · 400 · متن</div>` +
    `<div class="ts-sample ts-arabic" style="font-weight:400;font-size:14.5px">مساحة عمل عملية تجمع واجهة المساحة وبطاقة البدء ومشهدي الاستيعاب والقائمة المختصرة.</div></div>` +
    `<div class="ts-row"><div class="ts-tag">Familjen Grotesk · 600 · Latin Display · tracking -0.028em</div>` +
    `<div class="ts-sample ts-latin" style="font-weight:600;font-size:25px;letter-spacing:-0.028em">Baseerah — Cobalt 0123456789%</div></div>` +
    `<div class="ts-row"><div class="ts-tag">JetBrains Mono · 400 · Mono · tabular-nums</div>` +
    `<div class="ts-sample ts-mono" style="font-weight:400;font-size:15.5px">0123456789% — oklch(52% 0.19 258)</div></div>` +
    `</div>`
  );
}

function renderDirective(name, arg, body, ctx) {
  switch (name) {
    case 'visual-swatches':
      return renderSwatches(body);
    case 'visual-logo-showcase':
      return renderLogoShowcase(ctx);
    case 'type-specimen':
      return renderTypeSpecimen();
    case 'pagebreak':
      return '<div class="pagebreak"></div>';
    default:
      return (
        `<div class="directive-unknown" data-directive="${escapeHtml(name)}">` +
        body.map((l) => inline(l)).join('<br />') +
        `</div>`
      );
  }
}

/** Pre-read every local image referenced by `![..](path)` into base64 data URIs. */
async function buildAssetMap(md) {
  const map = new Map();
  const re = /!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let m;
  while ((m = re.exec(md))) {
    const ref = m[1];
    if (/^(https?:|data:)/i.test(ref)) continue;
    const abs = path.isAbsolute(ref)
      ? ref
      : path.join(PITCH_DIR, ref.replace(/^\.?\//, ''));
    if (map.has(abs)) continue;
    try {
      const b64 = (await readFile(abs)).toString('base64');
      const ext = path.extname(abs).toLowerCase();
      const mime =
        ext === '.jpg' || ext === '.jpeg'
          ? 'image/jpeg'
          : ext === '.webp'
            ? 'image/webp'
            : ext === '.svg'
              ? 'image/svg+xml'
              : 'image/png';
      map.set(abs, `data:${mime};base64,${b64}`);
    } catch {
      /* missing file: leave unresolved, rendered as a placeholder */
    }
  }
  return map;
}

/** Minimal, dependency-free Markdown -> HTML. */
function markdownToHtml(md, ctx = {}) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;

  const flushParagraph = (buf) => {
    if (buf.length) {
      out.push(`<p>${inline(buf.join(' '))}</p>`);
      buf.length = 0;
    }
  };

  const para = [];

  while (i < lines.length) {
    const line = lines[i];

    // Directive block: :::name ... :::
    const dop = line.match(/^:::\s*([a-zA-Z][\w-]*)\s*(.*)$/);
    if (dop) {
      flushParagraph(para);
      const name = dop[1];
      const arg = (dop[2] || '').trim();
      const body = [];
      i++;
      while (i < lines.length && !/^:::\s*$/.test(lines[i])) {
        body.push(lines[i]);
        i++;
      }
      i++; // consume closing :::
      out.push(renderDirective(name, arg, body, ctx));
      continue;
    }

    // Image: ![caption](path)
    const img = line.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)\s*$/);
    if (img) {
      flushParagraph(para);
      const alt = img[1].trim();
      const ref = img[2];
      const abs = path.isAbsolute(ref)
        ? ref
        : path.join(PITCH_DIR, ref.replace(/^\.?\//, ''));
      const src = ctx.assetMap && ctx.assetMap.get(abs);
      if (src) {
        out.push(
          `<figure class="imgfigure"><img src="${src}" alt="${escapeHtml(alt)}" />` +
            (alt ? `<figcaption>${inline(alt)}</figcaption>` : '') +
            `</figure>`,
        );
      } else {
        out.push(
          `<p class="missing-asset">⚠ صورة غير موجودة: ${escapeHtml(ref)}</p>`,
        );
      }
      i++;
      continue;
    }

    // Fenced code block
    if (/^```/.test(line)) {
      flushParagraph(para);
      const lang = line.replace(/^```/, '').trim();
      const body = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) {
        body.push(lines[i]);
        i++;
      }
      i++; // consume closing fence
      out.push(
        `<pre class="codeblock"${lang ? ` data-lang="${escapeHtml(lang)}"` : ''}><code>${escapeHtml(
          body.join('\n'),
        )}</code></pre>`,
      );
      continue;
    }

    // Blank line
    if (/^\s*$/.test(line)) {
      flushParagraph(para);
      i++;
      continue;
    }

    // Horizontal rule
    if (/^---+\s*$/.test(line)) {
      flushParagraph(para);
      out.push('<hr />');
      i++;
      continue;
    }

    // Heading
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      flushParagraph(para);
      const level = h[1].length;
      out.push(`<h${level}>${inline(h[2].trim())}</h${level}>`);
      i++;
      continue;
    }

    // Blockquote (consecutive > lines)
    if (/^\s*>/.test(line)) {
      flushParagraph(para);
      const groups = [];
      let cur = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) {
        const stripped = lines[i].replace(/^\s*>\s?/, '');
        if (/^\s*$/.test(stripped)) {
          if (cur.length) groups.push(cur);
          cur = [];
        } else {
          cur.push(stripped);
        }
        i++;
      }
      if (cur.length) groups.push(cur);
      const inner = groups
        .map((g) => `<p>${g.map((x) => inline(x)).join('<br />')}</p>`)
        .join('');
      out.push(`<blockquote>${inner}</blockquote>`);
      continue;
    }

    // Table: current line has | and next line is separator
    if (line.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      flushParagraph(para);
      const header = splitRow(line);
      i += 2; // skip header + separator
      const rows = [];
      while (i < lines.length && lines[i].includes('|') && !/^\s*$/.test(lines[i])) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      let t = '<table><thead><tr>';
      t += header.map((c) => `<th>${inline(c)}</th>`).join('');
      t += '</tr></thead><tbody>';
      for (const r of rows) {
        t += '<tr>' + r.map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>';
      }
      t += '</tbody></table>';
      out.push(t);
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      flushParagraph(para);
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
        i++;
      }
      out.push('<ul>' + items.map((it) => `<li>${inline(it)}</li>`).join('') + '</ul>');
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      flushParagraph(para);
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i++;
      }
      out.push('<ol>' + items.map((it) => `<li>${inline(it)}</li>`).join('') + '</ol>');
      continue;
    }

    // Paragraph text
    para.push(line.trim());
    i++;
  }
  flushParagraph(para);
  return out.join('\n');
}

/* ----------------------------- fonts / assets ----------------------------- */

async function buildFontFaces() {
  const faces = [];
  const weights = [400, 500, 600, 700];
  const arabicRange =
    'U+0600-06FF, U+0750-077F, U+0870-089F, U+08A0-08FF, U+200C-200E, U+2010-2011, U+FB50-FDFF, U+FE70-FEFC';
  const latinRange =
    'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';

  for (const w of weights) {
    for (const subset of ['arabic', 'latin']) {
      const file = path.join(FONTS_DIR, `plex-${subset}-${w}.woff2`);
      if (!existsSync(file)) continue;
      const b64 = (await readFile(file)).toString('base64');
      faces.push(`@font-face{
  font-family:'IBM Plex Sans Arabic';
  font-style:normal;
  font-weight:${w};
  font-display:block;
  src:url(data:font/woff2;base64,${b64}) format('woff2');
  unicode-range:${subset === 'arabic' ? arabicRange : latinRange};
}`);
    }
  }

  // Variable Latin fonts used by the live type specimen (offline, embedded).
  const varFonts = [
    { file: 'ibm-plex-sans.woff2', family: 'IBM Plex Sans', weight: '100 900' },
    { file: 'familjen-grotesk.woff2', family: 'Familjen Grotesk', weight: '300 700' },
    { file: 'jetbrains-mono.woff2', family: 'JetBrains Mono', weight: '100 800' },
  ];
  for (const vf of varFonts) {
    const file = path.join(FONTS_DIR, vf.file);
    if (!existsSync(file)) continue;
    const b64 = (await readFile(file)).toString('base64');
    faces.push(`@font-face{
  font-family:'${vf.family}';
  font-style:normal;
  font-weight:${vf.weight};
  font-display:block;
  src:url(data:font/woff2;base64,${b64}) format('woff2');
}`);
  }
  return faces.join('\n');
}

async function buildLogoDataUri() {
  const b64 = (await readFile(LOGO_PATH)).toString('base64');
  return `data:image/png;base64,${b64}`;
}

/* ----------------------------- document shell ----------------------------- */

function buildHtml({ bodyHtml, title, fontFaces, logoUri }) {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
${fontFaces}

:root{
  --color-paper: oklch(98.6% 0.005 250);
  --color-paper-2: oklch(96.2% 0.008 252);
  --color-paper-3: oklch(93% 0.011 252);
  --color-ink: oklch(21% 0.028 262);
  --color-ink-2: oklch(36% 0.022 260);
  --color-muted: oklch(50% 0.018 258);
  --color-rule: oklch(90% 0.009 252);
  --color-rule-2: oklch(83% 0.012 252);
  --color-graphite: oklch(21% 0.024 262);
  --color-graphite-2: oklch(26.5% 0.026 262);
  --color-graphite-ink: oklch(93% 0.010 250);
  --color-graphite-muted: oklch(69% 0.022 256);
  --color-accent: oklch(52% 0.19 258);
  --color-accent-deep: oklch(43% 0.2 262);
  --color-accent-wash: oklch(95% 0.028 256);
  --color-accent-ink: oklch(98.6% 0.005 250);
  --color-success: oklch(46% 0.12 150);
  --color-warning: oklch(47% 0.13 68);
  --color-error: oklch(50% 0.19 27);
  --font-arabic:'IBM Plex Sans Arabic','Noto Sans Arabic',system-ui,sans-serif;
  --font-mono:'JetBrains Mono',ui-monospace,'DejaVu Sans Mono',monospace;
  --cut-l:16px;
  --rule-hair:1px;
}

*{box-sizing:border-box;}

html,body{margin:0;padding:0;}

body{
  background:var(--color-paper);
  color:var(--color-ink);
  font-family:var(--font-arabic);
  font-size:10.5pt;
  line-height:1.6;
  letter-spacing:0;
  -webkit-print-color-adjust:exact;
  print-color-adjust:exact;
}

.sheet{padding:0 4mm;}

/* ---------- graphite masthead with cut corner ---------- */
.masthead{
  position:relative;
  background:var(--color-graphite);
  color:var(--color-graphite-ink);
  padding:20px 26px 22px;
  margin:0 0 26px;
  clip-path:polygon(0 0, 100% 0, 100% calc(100% - var(--cut-l)), calc(100% - var(--cut-l)) 100%, 0 100%);
  border-bottom:3px solid var(--color-accent);
}
.masthead .brandline{display:flex;align-items:center;gap:12px;}
.masthead img{height:40px;width:auto;object-fit:contain;display:block;filter:brightness(0) invert(1);}
.masthead .wordmark{font-weight:600;font-size:15pt;letter-spacing:0;}
.masthead .wordmark .sep{color:var(--color-graphite-muted);font-weight:400;margin:0 6px;}
.masthead .wordmark .latin{font-family:var(--font-arabic);font-weight:500;}
.masthead .kicker{
  margin-top:10px;font-size:9pt;color:var(--color-graphite-muted);
  border-top:1px solid var(--color-graphite-2);padding-top:9px;
}

/* ---------- headings ---------- */
h1{
  font-size:22pt;line-height:1.25;font-weight:700;color:var(--color-ink);
  margin:0 0 6px;padding:0 0 14px;border-bottom:2px solid var(--color-accent);
  break-after:avoid;
}
h2{
  font-size:15pt;font-weight:600;color:var(--color-ink);
  margin:26px 0 12px;padding:8px 14px;
  background:var(--color-paper-2);
  border-inline-start:4px solid var(--color-accent);
  border-radius:6px;
  break-after:avoid;
}
h3{
  font-size:12pt;font-weight:600;color:var(--color-ink-2);
  margin:18px 0 8px;break-after:avoid;
}
p{margin:0 0 10px;}
strong{font-weight:600;color:var(--color-ink);}

/* ---------- lists ---------- */
ul,ol{margin:0 0 12px;padding-inline-start:22px;}
li{margin:0 0 6px;break-inside:avoid;}

/* ---------- blockquote ---------- */
blockquote{
  margin:0 0 16px;padding:12px 16px;
  background:var(--color-accent-wash);
  border-inline-start:4px solid var(--color-accent);
  border-radius:6px;
  color:var(--color-ink-2);
  break-inside:avoid;
}
blockquote p{margin:0 0 6px;}
blockquote p:last-child{margin-bottom:0;}

/* ---------- code ---------- */
code{
  font-family:var(--font-mono);
  font-size:8.8pt;
  direction:ltr;unicode-bidi:embed;
  background:var(--color-paper-3);
  border:1px solid var(--color-rule);
  border-radius:4px;
  padding:1px 5px;
  color:var(--color-accent-deep);
  font-variant-numeric:tabular-nums;
}
pre.codeblock{
  margin:0 0 14px;padding:12px 14px;
  background:var(--color-graphite);
  color:var(--color-graphite-ink);
  border-radius:8px;
  border:1px solid var(--color-graphite-2);
  overflow:hidden;
  break-inside:avoid;
  direction:ltr;text-align:left;
}
pre.codeblock code{
  background:none;border:none;padding:0;color:inherit;
  font-size:8.6pt;line-height:1.5;direction:ltr;
}

/* ---------- tables ---------- */
table{
  width:100%;border-collapse:collapse;margin:0 0 16px;
  font-size:9.2pt;break-inside:avoid;
  border:1px solid var(--color-rule-2);
  border-radius:8px;overflow:hidden;
}
thead th{
  background:var(--color-graphite);color:var(--color-graphite-ink);
  font-weight:600;text-align:start;padding:8px 10px;
  border-bottom:1px solid var(--color-graphite-2);
}
tbody td{
  padding:7px 10px;border-bottom:1px solid var(--color-rule);
  vertical-align:top;
}
tbody tr:nth-child(even){background:var(--color-paper-2);}
tbody tr:last-child td{border-bottom:none;}
td code{white-space:nowrap;}

hr{
  border:none;border-top:1px solid var(--color-rule-2);
  margin:22px 0;
}

/* keep section blocks tidy across page breaks */
h1,h2,h3,blockquote,table,pre,ul,ol{page-break-inside:avoid;}

/* ---------- visual: color swatches ---------- */
.swatch-grid{
  display:grid;grid-template-columns:repeat(3,1fr);gap:10px;
  margin:0 0 16px;break-inside:avoid;
}
.swatch{
  border:1px solid var(--color-rule-2);border-radius:8px;overflow:hidden;
  background:var(--color-paper);display:flex;flex-direction:column;
}
.swatch .chip{height:46px;width:100%;display:block;border-bottom:1px solid var(--color-rule);}
.swatch .chip-light{border:1px solid var(--color-rule-2);border-bottom:none;}
.swatch .sw-meta{padding:7px 9px;display:flex;flex-direction:column;gap:2px;}
.swatch .sw-label{font-weight:600;font-size:9.5pt;color:var(--color-ink);}
.swatch .sw-val{font-family:var(--font-mono);font-size:7.4pt;direction:ltr;unicode-bidi:embed;color:var(--color-accent-deep);word-break:break-word;}
.swatch .sw-role{font-size:7.5pt;color:var(--color-muted);line-height:1.35;}

/* ---------- visual: logo showcase ---------- */
.logo-showcase{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 0 16px;break-inside:avoid;}
.logo-panel{border-radius:10px;overflow:hidden;border:1px solid var(--color-rule-2);}
.logo-panel .logo-box{height:120px;display:flex;align-items:center;justify-content:center;padding:18px;}
.logo-panel.on-paper{background:var(--color-paper);}
.logo-panel.on-graphite{background:var(--color-graphite);}
.logo-panel .logo-box img{max-height:78px;width:auto;object-fit:contain;display:block;}
.logo-panel .logo-box img.inv{filter:brightness(0) invert(1);}
.logo-panel .logo-cap{padding:8px 12px;display:flex;flex-direction:column;gap:2px;background:var(--color-paper-2);border-top:1px solid var(--color-rule);}
.logo-panel.on-graphite .logo-cap{background:var(--color-graphite-2);border-top:1px solid var(--color-graphite-2);}
.logo-panel .logo-cap strong{font-size:9pt;color:var(--color-ink);}
.logo-panel .logo-cap span{font-size:7.6pt;color:var(--color-muted);}
.logo-panel.on-graphite .logo-cap strong{color:var(--color-graphite-ink);}
.logo-panel.on-graphite .logo-cap span{color:var(--color-graphite-muted);}

/* ---------- visual: type specimen ---------- */
.type-specimen{border:1px solid var(--color-rule-2);border-radius:10px;overflow:hidden;margin:0 0 16px;break-inside:avoid;background:var(--color-paper);}
.ts-row{padding:10px 14px;border-bottom:1px solid var(--color-rule);}
.ts-row:last-child{border-bottom:none;}
.ts-row:nth-child(even){background:var(--color-paper-2);}
.ts-tag{font-size:7.3pt;color:var(--color-muted);margin-bottom:5px;}
.ts-sample{color:var(--color-ink);}
.ts-arabic{font-family:'IBM Plex Sans Arabic',sans-serif;letter-spacing:0;}
.ts-latin{font-family:'Familjen Grotesk','IBM Plex Sans Arabic',sans-serif;direction:ltr;text-align:left;}
.ts-mono{font-family:var(--font-mono);direction:ltr;text-align:left;font-variant-numeric:tabular-nums;color:var(--color-accent-deep);}

/* ---------- figures / images ---------- */
figure.imgfigure{margin:0 0 16px;break-inside:avoid;text-align:center;}
figure.imgfigure img{max-width:100%;height:auto;display:block;margin:0 auto;border:1px solid var(--color-rule-2);border-radius:8px;}
figure.imgfigure figcaption{margin-top:6px;font-size:8pt;color:var(--color-muted);}
.missing-asset{color:var(--color-error);font-size:9pt;}
.pagebreak{break-after:page;height:0;}
.directive-unknown{border:1px dashed var(--color-rule-2);border-radius:6px;padding:8px 10px;color:var(--color-muted);}
</style>
</head>
<body>
<div class="sheet">
  <header class="masthead">
    <div class="brandline">
      <img src="${logoUri}" alt="Baseerah — بصيرة" />
      <div class="wordmark">بَصيرة<span class="sep">|</span><span class="latin">Baseerah</span></div>
    </div>
    <div class="kicker">${escapeHtml(title)}</div>
  </header>
  <main>
${bodyHtml}
  </main>
</div>
</body>
</html>`;
}

/* ----------------------------- rendering ----------------------------- */

const FOOTER_TEMPLATE = `
<div style="width:100%;font-family:'Noto Sans Arabic',sans-serif;font-size:8pt;color:#5c6675;
  border-top:1px solid #d9dee7;padding-top:5px;text-align:center;">
  <span>بَصيرة — صفحة </span><span class="pageNumber"></span><span> من </span><span class="totalPages"></span>
</div>`;

/**
 * Resolve an output PDF path.
 * - Absolute paths are used as-is.
 * - Paths with a directory component (e.g. `pitch-deck/01-الأوتالين.pdf`)
 *   resolve from the current working directory.
 * - Bare filenames (registry defaults) resolve inside `pitch-deck/`.
 */
function resolveOut(out) {
  if (path.isAbsolute(out)) return out;
  if (out.includes('/') || out.includes('\\')) return path.resolve(process.cwd(), out);
  return path.join(PITCH_DIR, out);
}

async function renderOne(browser, doc) {
  const srcPath = path.join(PITCH_DIR, doc.src);
  const md = await readFile(srcPath, 'utf8');

  const [fontFaces, logoUri, assetMap] = await Promise.all([
    buildFontFaces(),
    buildLogoDataUri(),
    buildAssetMap(md),
  ]);
  const bodyHtml = markdownToHtml(md, { logoUri, assetMap });
  const html = buildHtml({ bodyHtml, title: doc.title, fontFaces, logoUri });

  const page = await browser.newPage({ locale: 'ar-SA' });
  await page.setContent(html, { waitUntil: 'load' });
  // Give the embedded fonts a tick to fully decode before printing.
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.waitForTimeout(120);

  const outPath = resolveOut(doc.out);
  await page.pdf({
    path: outPath,
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<div></div>',
    footerTemplate: FOOTER_TEMPLATE,
    margin: { top: '16mm', bottom: '15mm', left: '13mm', right: '13mm' },
  });
  await page.close();

  const { size } = await import('node:fs').then((fs) => fs.promises.stat(outPath));
  return { outPath, size };
}

function resolveDocs(requested) {
  if (!requested.length) return DOCS;

  const docs = [];
  for (const arg of requested) {
    // A `.pdf` argument sets the output path of the preceding source doc.
    if (/\.pdf$/i.test(arg)) {
      const prev = docs[docs.length - 1];
      if (prev) {
        prev.out = arg;
        continue;
      }
      console.error(`! ignoring output without a source: ${arg}`);
      continue;
    }

    const base = path.basename(arg);
    const found = DOCS.find((d) => d.src === arg || d.out === arg || d.src === base);
    if (found) {
      docs.push({ ...found });
    } else {
      const stem = base.replace(/\.md$/i, '');
      docs.push({ src: base, out: `${stem}.pdf`, title: stem });
    }
  }
  return docs;
}

async function main() {
  const docs = resolveDocs(process.argv.slice(2));

  if (!existsSync(LOGO_PATH)) {
    throw new Error(`Logo not found at ${LOGO_PATH}`);
  }

  const browser = await chromium.launch({
    executablePath: existsSync(CHROME) ? CHROME : undefined,
    args: ['--no-sandbox', '--font-render-hinting=none'],
  });

  try {
    for (const doc of docs) {
      const srcPath = path.join(PITCH_DIR, doc.src);
      if (!existsSync(srcPath)) {
        console.error(`! skip (missing): ${doc.src}`);
        continue;
      }
      const { outPath, size } = await renderOne(browser, doc);
      console.log(`✓ ${path.basename(outPath)}  (${(size / 1024).toFixed(0)} KB)`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});