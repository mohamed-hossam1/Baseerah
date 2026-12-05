export interface CandidateContact {
  name: string | null
  email: string | null
  phone: string | null
  linkedin: string | null
}

const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]+/g
const PHONE_CANDIDATE_RE = /(?:\+|00)?\d[\d\s().-]{6,18}\d/g
const LINKEDIN_RE = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[^\s<>"')]+/gi
const URL_RE = /\b(?:https?:\/\/|www\.)[^\s)]+/gi

const CV_HEADING_RE =
  /^(?:curriculum\s+vitae|résumé|resume|cv|سيرة\s*ذاتية|السيرة\s*الذاتية|الخبرة|الخبرات|العمل|التعليم|المؤهل|المهارات|المشاريع|نبذة|الملخص|الهدف|المراجع|الشهادات|اللغات|الاهتمامات|الجوائز|experience|work\s+experience|employment|education|skills|technical\s+skills|projects|summary|professional\s+summary|objective|references|certifications|languages|interests|awards|publications)\s*:?$/i

const ROLE_WORD_RE =
  /\b(?:engineer|engineering|developer|development|manager|management|specialist|consultant|architect|designer|analyst|scientist|lead|head|director|officer|coordinator|administrator|technician|intern|trainee|executive|associate|assistant|president|founder|co-founder|cto|ceo|cfo|coo|full[\s-]?stack|front[\s-]?end|back[\s-]?end|backend|frontend|devops|scrum|agile|senior|junior|principal|staff|mid[\s-]?level)\b|(?:^|\s)(?:مهندس|مهندسة|مطور|مطورة|مدير|إدارة|أخصائي|استشاري|معماري|مصمم|محلل|قائد|رئيس|مسؤول|منسق|مشرف|تنفيذي|مساعد|متدرب|تقني|كبير|أول|مبتدئ|سنوات)(?:\s|$)/i

const LABEL_RE =
  /^(?:full\s*name|name|email|e-mail|phone|mobile|tel|address|linkedin|nationality|religion|gender|marital\s+status|age|dob|date\s+of\s+birth|الاسم|البريد|الهاتف|الجوال|العنوان|الجنسية|الديانة|الجنس|الحالة|العمر|تاريخ\s+الميلاد)\s*[:：-]/i

const WORD_RE = /^[A-Za-z\u0600-\u06FF][A-Za-z\u0600-\u06FF'-]*\.?$/

function isYearRangeOrDate(value: string): boolean {
  const trimmed = value.trim()
  if (/^(?:19|20)\d{2}\s*[-–—/]\s*(?:19|20)\d{2}$/.test(trimmed)) return true
  if (/^(?:19|20)\d{2}\s*[-–—/.]\s*\d{1,2}\s*[-–—/.]\s*\d{1,2}$/.test(trimmed)) return true
  if (/^\d{1,2}\s*[-–—/.]\s*\d{1,2}\s*[-–—/.]\s*(?:19|20)\d{2}$/.test(trimmed)) return true
  return false
}

function extractEmail(text: string): string | null {
  const match = text.match(EMAIL_RE)
  if (!match || match.length === 0) return null
  for (const candidate of match) {
    const cleaned = candidate.replace(/^[.\- ]+|[.\- ]+$/g, '').trim().toLowerCase()
    if (cleaned.includes('@')) return cleaned
  }
  return null
}

function extractPhone(text: string): string | null {
  const matches = text.match(PHONE_CANDIDATE_RE)
  if (!matches || matches.length === 0) return null

  for (const raw of matches) {
    const trimmed = raw.trim()
    if (isYearRangeOrDate(trimmed)) continue

    const digits = trimmed.replace(/\D/g, '')
    if (digits.length < 8 || digits.length > 16) continue
    if (/^(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])$/.test(digits)) continue

    const hasPlus = trimmed.startsWith('+') || trimmed.startsWith('(+')
    return (hasPlus ? '+' : '') + digits
  }

  return null
}

function extractLinkedin(text: string): string | null {
  const match = text.match(LINKEDIN_RE)
  if (!match || match.length === 0) return null
  const raw = match[0].replace(/[.,;:]+$/g, '')
  if (/^https?:\/\//i.test(raw)) return raw
  return `https://${raw}`
}

const ARABIC_RE = /[\u0600-\u06FF]/
const ARABIC_END_ONLY_RE = /^[\u062f\u0630\u0631\u0632\u0648\u0629\u0649]/
const ARABIC_START_ONLY_RE = /[\u0622\u0623\u0625\u0627]/

function reverseChars(value: string): string {
  return [...value].reverse().join('')
}

function arabicOrderPenalty(words: string[]): number {
  let penalty = 0
  for (const word of words) {
    if (word.length > 1 && ARABIC_END_ONLY_RE.test(word)) penalty += 2
    if (word.length > 1 && ARABIC_START_ONLY_RE.test(word.slice(1))) penalty += 2
  }
  return penalty
}

function looksLikeCleanName(line: string): string | null {
  const trimmed = line.trim()
  if (trimmed.length === 0 || trimmed.length > 50) return null
  if (/\d/.test(trimmed)) return null
  if (LABEL_RE.test(trimmed)) return null
  if (CV_HEADING_RE.test(trimmed)) return null
  if (ROLE_WORD_RE.test(trimmed)) return null
  if (EMAIL_RE.test(trimmed)) return null
  if (URL_RE.test(trimmed)) return null
  if (PHONE_CANDIDATE_RE.test(trimmed)) return null
  if (/[،؛؟@#$%&*_+=/\\[\]{}|~^`!]/.test(trimmed)) return null

  if (!ARABIC_RE.test(trimmed)) {
    const words = trimmed.split(/\s+/).filter(Boolean)
    if (words.length >= 2 && words.length <= 5 && words.every((word) => WORD_RE.test(word))) {
      return trimmed.replace(/\s+/g, ' ').trim()
    }
    return null
  }

  const logical = trimmed
  const reversed = reverseChars(trimmed)
  const candidates =
    arabicOrderPenalty(reversed.split(/\s+/)) < arabicOrderPenalty(logical.split(/\s+/))
      ? [reversed, logical]
      : [logical, reversed]

  for (const candidate of candidates) {
    const words = candidate.split(/\s+/).filter(Boolean)
    if (words.length < 2 || words.length > 5) continue
    if (words.every((word) => WORD_RE.test(word))) {
      return candidate.replace(/\s+/g, ' ').trim()
    }
  }

  return null
}

function extractName(text: string): string | null {
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  const nonEmptyLines = normalized
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .slice(0, 8)

  for (const line of nonEmptyLines) {
    const name = looksLikeCleanName(line)
    if (name) return name
  }

  return null
}

/**
 * Deterministically extract candidate contact details from raw CV text.
 * Never pass these fields into blindScreenCvText or the AI CV evaluator.
 */
export function extractCandidateContact(rawText: string): CandidateContact {
  if (!rawText || rawText.trim().length === 0) {
    return { name: null, email: null, phone: null, linkedin: null }
  }

  return {
    name: extractName(rawText),
    email: extractEmail(rawText),
    phone: extractPhone(rawText),
    linkedin: extractLinkedin(rawText),
  }
}