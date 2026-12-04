/**
 * Text hygiene for model output.
 *
 * Models occasionally return strings that are escaped twice (`"\\n"` instead of
 * a real newline) or contain lightweight Markdown (`**bold**`, `## Heading`).
 * Every surface in this app renders plain text, so both forms show up as noise
 * (literal `\n`, stray `**`). Normalising once, where structured output is
 * produced, keeps every task consistent.
 */

/** Fields that must stay verbatim (quoted CV evidence); only escapes are undone. */
const VERBATIM_KEYS = new Set(['verbatimQuote'])

/** Turn literal escape sequences (`\n`, `\r`, `\t`) into real characters. */
export function unescapeModelText(input: string): string {
  return input
    .replace(/\\r\\n|\\n|\\r/g, '\n')
    .replace(/\\t/g, '\t')
}

function stripMarkdown(text: string): string {
  return text
    .split('\n')
    .map((line) => {
      let out = line.replace(/^ {0,3}#{1,6}\s+/, '')
      out = out.replace(/^ {0,3}(?:[*+•])\s+/, '- ')
      out = out.replace(/\*\*(.+?)\*\*/g, '$1')
      out = out.replace(/__(.+?)__/g, '$1')
      out = out.replace(/`([^`]+)`/g, '$1')
      out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1 ($2)')
      return out
    })
    .join('\n')
}

/** Convert model text to the plain, human-readable text this app stores and shows. */
export function normalizeAiText(input: string): string {
  return stripMarkdown(unescapeModelText(input))
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * Recursively normalise every string in a structured model result.
 * `verbatimQuote`-style fields only have escapes undone, never Markdown stripped.
 */
export function normalizeAiStrings<T>(value: T, key?: string): T {
  if (typeof value === 'string') {
    return (key && VERBATIM_KEYS.has(key) ? unescapeModelText(value) : normalizeAiText(value)) as T
  }
  if (Array.isArray(value)) {
    return value.map((item) => normalizeAiStrings(item, key)) as T
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [childKey, child] of Object.entries(value)) {
      out[childKey] = normalizeAiStrings(child, childKey)
    }
    return out as T
  }
  return value
}
