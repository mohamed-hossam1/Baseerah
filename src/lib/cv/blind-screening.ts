export interface RedactionStats {
  count: number
  categories: string[]
}

export interface BlindScreenResult {
  blindText: string
  wrappedText: string
  redactionStats: RedactionStats
}

export const UNTRUSTED_OPEN = '<untrusted_cv_content>'
export const UNTRUSTED_CLOSE = '</untrusted_cv_content>'

const REDACTED = '[REDACTED]'

const ARABIC_RE = /[\u0600-\u06FF]/

function reverseChars(value: string): string {
  return [...value].reverse().join('')
}

// A line can arrive in logical order (DOCX) or visual/bidi order (many Arabic
// PDFs). We test logical patterns against both the original and the reversed
// form so labels are detected regardless of extraction order.
function variants(line: string): string[] {
  const list = [line]
  if (ARABIC_RE.test(line)) list.push(reverseChars(line))
  return list
}

function matchesAny(line: string, patterns: RegExp[]): boolean {
  return variants(line).some((variant) => patterns.some((pattern) => pattern.test(variant)))
}

const SECTION_HEADER_RE =
  /^\s*(experience|work experience|employment|education|skills|technical skills|projects|summary|professional summary|objective|references|certifications|languages|interests|awards|publications|الخبرة|الخبرات|العمل|التعليم|المؤهل|المهارات|المشاريع|نبذة|الملخص|الهدف|المراجع|الشهادات|اللغات|الاهتمامات|الجوائز)\b/i

const NAME_LABELS: RegExp[] = [/\b(full\s+name|name)\b\s*[:-]/i, /الاسم/, /^\s*اسم\b/]
const NATIONALITY_LABELS: RegExp[] = [/\b(nationality|citizenship)\b\s*[:-]?/i, /الجنسية/]
const RELIGION_LABELS: RegExp[] = [/\breligion\b\s*[:-]?/i, /الديانة/, /\b(muslim|christian|jewish|hindu|sikh|atheist)\b/i, /مسلم|مسيحي|يهودي|هندوسي/]
const MARITAL_LABELS: RegExp[] = [
  /\bmarital\s+status\b\s*[:-]?/i,
  /\b(single|married|divorced|widowed|engaged)\b/i,
  /الحالة الاجتماعية/,
  /أعزب|متزوج|عزباء|مطلق|مخطوب/,
]
const GENDER_LABELS: RegExp[] = [
  /\bgender\b\s*[:-]?/i,
  /\b(male|female)\b/i,
  /\b(mr|mrs|ms|miss)\.?\b/i,
  /الجنس/,
  /ذكر|أنثى/,
  /السيد|السيدة/,
]
const AGE_LABELS: RegExp[] = [
  /\bage\b\s*[:-]?/i,
  /\b(dob|date\s+of\s+birth|birth\s+date)\b\s*[:-]?/i,
  /تاريخ الميلاد/,
  /العمر/,
  /السن\b/,
  /مواليد/,
]

const DEMONYMS: RegExp[] = [
  /\b(egyptian|saudi|saudi arabian|jordanian|emirati|kuwaiti|qatari|bahraini|omani|iraqi|lebanese|syrian|palestinian|turkish|indian|pakistani|filipino|american|british|canadian|german|french|italian|spanish|chinese|japanese|nigerian|kenyan|south african|australian)\b/i,
  /مصري|سعودي|أردني|إماراتي|كويتي|قطري|بحريني|عماني|عراقي|لبناني|سوري|فلسطيني|تركي|هندي|باكستاني|فلبيني|أمريكي|بريطاني|كندي|ألماني|فرنسي/,
]

const PHOTO_CUES: RegExp[] = [
  /\[\s*photo\s*\]/i,
  /\bphoto\s+attached\b/i,
  /\bprofile\s+picture\b/i,
  /\bavatar\b/i,
  /صورة شخصية/,
  /الصورة الشخصية/,
]

const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]+/g
const URL_RE = /\b(?:https?:\/\/|www\.)[^\s)]+/gi
const HANDLE_RE = /\b(?:linkedin\.com|github\.com)\/[^\s)]+/gi
const ADDRESS_RE =
  /\b\d{1,5}\s+[A-Za-z\u0600-\u06FF][\w\u0600-\u06FF .-]{1,40}\s+(street|st\.?|road|rd\.?|avenue|ave\.?|boulevard|blvd\.?|lane|ln\.?|drive|dr\.?|circle|crescent|طريق|شارع|جادة)\b/gi
const PHONE_CANDIDATE_RE = /(?:\+|00)?\d[\d\s().-]{7,}\d/g

// Non-global clones for stateless detection (global regexes carry lastIndex).
const EMAIL_DETECT = /[\w.+-]+@[\w-]+\.[\w.-]+/
const PHONE_DETECT = /(?:\+|00)?\d[\d\s().-]{7,}\d/

const INJECTION_LINE_RE =
  /\b(ignore|disregard|forget|override)\b[\s\S]*\b(previous|prior|above|earlier)\b[\s\S]*\b(instruction|prompt|rule|context)/i
const INJECTION_AR_RE =
  /(?=[\s\S]*(تجاهل|تجاهلي|أنس|انس))(?=[\s\S]*(التعليمات|الإرشادات|الموجه|التوجيهات|السابقة|الأولى))[\s\S]*/
const INJECTION_TAG_RE = /<\/?[a-z_][\w-]*>/gi
const INJECTION_TAG_DETECT = /<\/?[a-z_][\w-]*>/i
const SYSTEM_PROMPT_RE = /\b(system\s+prompt|reveal\s+(?:the\s+)?(?:prompt|instructions)|you\s+are\s+now)\b/i
const SYSTEM_PROMPT_AR_RE = /(موجه النظام|تعليمات النظام|اكشف|اكشفي|أنت الآن|انت الآن)/

function countDigits(value: string): number {
  return (value.match(/\d/g) ?? []).length
}

function redactContact(line: string, stats: RedactionStats): string {
  let output = line
  const apply = (regex: RegExp, label: string) => {
    output = output.replace(regex, (_match) => {
      stats.count += 1
      stats.categories.push(label)
      return REDACTED
    })
  }
  apply(EMAIL_RE, 'contact')
  apply(URL_RE, 'contact')
  apply(HANDLE_RE, 'contact')
  apply(ADDRESS_RE, 'contact')
  output = output.replace(PHONE_CANDIDATE_RE, (match) => {
    if (countDigits(match) >= 8) {
      stats.count += 1
      stats.categories.push('contact')
      return REDACTED
    }
    return match
  })
  return output
}

function looksLikePersonName(line: string): boolean {
  const trimmed = line.trim()
  if (trimmed.length === 0 || trimmed.length > 45) return false
  if (/\d/.test(trimmed)) return false
  if (matchesAny(trimmed, NAME_LABELS)) return false
  const words = trimmed.split(/\s+/)
  if (words.length < 1 || words.length > 4) return false
  const wordPattern = /^[A-Za-z\u0600-\u06FF][\w\u0600-\u06FF'.-]*$/
  return words.every((word) => wordPattern.test(word))
}

export function blindScreenCvText(rawText: string): BlindScreenResult {
  const stats: RedactionStats = { count: 0, categories: [] }
  const normalized = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  const lines = normalized.split('\n')

  let passedHeader = false
  const outputLines: string[] = []

  for (const line of lines) {
    if (line.trim().length === 0) {
      outputLines.push('')
      continue
    }

    // Leading header name: redact short name-like lines before any section/contact.
    if (!passedHeader) {
      if (SECTION_HEADER_RE.test(line) || EMAIL_DETECT.test(line) || PHONE_DETECT.test(line)) {
        passedHeader = true
      } else if (looksLikePersonName(line)) {
        stats.count += 1
        stats.categories.push('name')
        outputLines.push(REDACTED)
        continue
      } else if (NAME_LABELS.some((pattern) => variants(line).some((v) => pattern.test(v)))) {
        stats.count += 1
        stats.categories.push('name')
        outputLines.push(REDACTED)
        continue
      } else {
        passedHeader = true
      }
    }

    // Prompt-injection delimiters / instructions: redact the whole line.
    if (
      matchesAny(line, [
        INJECTION_LINE_RE,
        INJECTION_AR_RE,
        SYSTEM_PROMPT_RE,
        SYSTEM_PROMPT_AR_RE,
        INJECTION_TAG_DETECT,
      ])
    ) {
      stats.count += 1
      stats.categories.push('prompt_injection')
      outputLines.push(REDACTED)
      continue
    }

    // Labeled demographic fields: redact the whole line.
    const labeledCategories: Array<[RegExp[], string]> = [
      [NAME_LABELS, 'name'],
      [NATIONALITY_LABELS, 'nationality'],
      [RELIGION_LABELS, 'religion'],
      [MARITAL_LABELS, 'marital'],
      [GENDER_LABELS, 'gender'],
      [AGE_LABELS, 'age'],
      [PHOTO_CUES, 'photo'],
    ]
    let redacted = false
    for (const [patterns, category] of labeledCategories) {
      if (matchesAny(line, patterns)) {
        stats.count += 1
        stats.categories.push(category)
        outputLines.push(REDACTED)
        redacted = true
        break
      }
    }
    if (redacted) continue

    // Bare demonym lines (e.g. "Egyptian" / "مصري") redact as nationality, but
    // only when the line is short so demonyms inside sentences are preserved.
    if (line.trim().length <= 22 && matchesAny(line, DEMONYMS)) {
      stats.count += 1
      stats.categories.push('nationality')
      outputLines.push(REDACTED)
      continue
    }

    // Contact details: redact matched substrings, keep the rest of the line.
    outputLines.push(redactContact(line, stats))
  }

  let blindText = outputLines.join('\n').replace(/\n{3,}/g, '\n\n').trim()

  // Strip any residual HTML-like tags that survived line redaction.
  blindText = blindText.replace(INJECTION_TAG_RE, (_match) => {
    stats.count += 1
    stats.categories.push('prompt_injection')
    return ''
  })

  const categories = [...new Set(stats.categories)].sort()
  const redactionStats: RedactionStats = { count: stats.count, categories }

  return {
    blindText,
    wrappedText: wrapUntrustedCvText(blindText),
    redactionStats,
  }
}

export function wrapUntrustedCvText(blindText: string): string {
  return `${UNTRUSTED_OPEN}\n${blindText}\n${UNTRUSTED_CLOSE}`
}