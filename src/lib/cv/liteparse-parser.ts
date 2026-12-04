import { LiteParse } from '@llamaindex/liteparse'
import mammoth from 'mammoth'
import { extractText } from 'unpdf'

export type ParseErrorCode = 'corrupt_file' | 'empty_file' | 'unsupported_format'

export type ParseResult =
  | { ok: true; text: string; pageCount: number }
  | { ok: false; errorCode: ParseErrorCode; message: string }

export interface ParseInput {
  bytes: Uint8Array
  mimeType: string
  fileName: string
}

type SupportedFormat = 'pdf' | 'docx'

function detectFormat(input: ParseInput): SupportedFormat | null {
  const name = input.fileName.toLowerCase()
  const mime = input.mimeType.toLowerCase()
  if (mime === 'application/pdf' || name.endsWith('.pdf')) return 'pdf'
  if (
    mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    name.endsWith('.docx')
  ) {
    return 'docx'
  }
  return null
}

function hasPdfMagic(bytes: Uint8Array): boolean {
  if (bytes.length < 5) return false
  const head = String.fromCharCode(...bytes.slice(0, 5))
  return head === '%PDF-'
}

function hasZipMagic(bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false
  return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04
}

function isBlank(text: string): boolean {
  return text.replace(/\s+/g, '').length === 0
}

async function parsePdf(bytes: Uint8Array): Promise<ParseResult> {
  if (!hasPdfMagic(bytes)) {
    return { ok: false, errorCode: 'corrupt_file', message: 'File is not a valid PDF (bad signature).' }
  }
  try {
    const parser = new LiteParse({ ocrEnabled: false, quiet: true })
    const result = await parser.parse(Buffer.from(bytes))
    const text = (result.text ?? '').replace(/\r\n/g, '\n').trim()
    if (isBlank(text)) {
      return { ok: false, errorCode: 'empty_file', message: 'PDF contains no extractable text.' }
    }
    return { ok: true, text, pageCount: result.totalPages || result.pages.length || 1 }
  } catch (primaryError) {
    // The native liteparse/pdfium binary can panic on some PDFs in serverless
    // environments (e.g. Vercel), surfacing as "Panic in async function".
    // Fall back to a pure-JS extractor so a readable CV still parses.
    const fallback = await parsePdfFallback(bytes)
    if (fallback) return fallback

    const message = primaryError instanceof Error ? primaryError.message : String(primaryError)
    if (/password|encrypt/i.test(message)) {
      return { ok: false, errorCode: 'corrupt_file', message: 'PDF is password-protected.' }
    }
    return { ok: false, errorCode: 'corrupt_file', message: `Could not read PDF: ${message}` }
  }
}

async function parsePdfFallback(bytes: Uint8Array): Promise<ParseResult | null> {
  try {
    const { totalPages, text } = await extractText(Buffer.from(bytes), { mergePages: true })
    const cleaned = (text ?? '').replace(/\r\n/g, '\n').trim()
    if (isBlank(cleaned)) {
      return { ok: false, errorCode: 'empty_file', message: 'PDF contains no extractable text.' }
    }
    return { ok: true, text: cleaned, pageCount: totalPages || 1 }
  } catch {
    return null
  }
}

async function parseDocx(bytes: Uint8Array): Promise<ParseResult> {
  if (!hasZipMagic(bytes)) {
    return { ok: false, errorCode: 'corrupt_file', message: 'File is not a valid DOCX (bad signature).' }
  }
  try {
    const result = await mammoth.extractRawText({ buffer: Buffer.from(bytes) })
    const text = (result.value ?? '').replace(/\r\n/g, '\n').trim()
    if (isBlank(text)) {
      return { ok: false, errorCode: 'empty_file', message: 'DOCX contains no extractable text.' }
    }
    return { ok: true, text, pageCount: 1 }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return { ok: false, errorCode: 'corrupt_file', message: `Could not read DOCX: ${message}` }
  }
}

export async function liteparseParser(input: ParseInput): Promise<ParseResult> {
  const format = detectFormat(input)
  if (!format) {
    return {
      ok: false,
      errorCode: 'unsupported_format',
      message: 'Unsupported file type. Upload a PDF or DOCX file.',
    }
  }
  if (input.bytes.length === 0) {
    return { ok: false, errorCode: 'empty_file', message: 'The uploaded file is empty.' }
  }
  return format === 'pdf' ? parsePdf(input.bytes) : parseDocx(input.bytes)
}