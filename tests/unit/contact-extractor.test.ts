import { test } from 'node:test'
import assert from 'node:assert/strict'
import { extractCandidateContact } from '../../src/lib/cv/contact-extractor'
import { blindScreenCvText } from '../../src/lib/cv/blind-screening'
import {
  ARABIC_CV_LINES,
  ENGLISH_CV_LINES,
  MIXED_CV_PARAGRAPHS,
  buildCvFixtures,
} from '../fixtures/cv-fixtures'

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
const fixtures = buildCvFixtures()

test('extracts English contact details from raw text', () => {
  const raw = ENGLISH_CV_LINES.join('\n')
  const contact = extractCandidateContact(raw)

  assert.equal(contact.name, 'Johnathan Q. Sample')
  assert.equal(contact.email, 'johnathan.sample@example.com')
  assert.equal(contact.phone, '+201005550199')
  assert.equal(contact.linkedin, 'https://linkedin.com/in/johnathan-sample')
})

test('extracts English contact details from parsed PDF fixture and keeps AI blind text 100% blind', async () => {
  const parsed = await import('../../src/lib/cv/liteparse-parser').then((m) =>
    m.liteparseParser({
      bytes: fixtures.englishPdf,
      mimeType: 'application/pdf',
      fileName: 'english.pdf',
    }),
  )
  assert.equal(parsed.ok, true)
  if (!parsed.ok) return

  const contact = extractCandidateContact(parsed.text)
  assert.equal(contact.name, 'Johnathan Q. Sample')
  assert.equal(contact.email, 'johnathan.sample@example.com')
  assert.equal(contact.phone, '+201005550199')
  assert.equal(contact.linkedin, 'https://linkedin.com/in/johnathan-sample')

  const blind = blindScreenCvText(parsed.text)
  assert.ok(!blind.blindText.includes(contact.name ?? '___'))
  assert.ok(!blind.blindText.includes(contact.email ?? '___'))
  assert.ok(!blind.blindText.includes('+20 100'))
  assert.ok(!blind.blindText.includes('linkedin.com'))
})

test('extracts Arabic contact details from raw text and PDF fixture', async () => {
  const raw = ARABIC_CV_LINES.join('\n')
  const contact = extractCandidateContact(raw)

  assert.equal(contact.name, 'أحمد حسن')
  assert.equal(contact.email, 'ahmed.hassan@example.com')
  assert.equal(contact.phone, '+966501234567')
  assert.equal(contact.linkedin, null)

  const parsed = await import('../../src/lib/cv/liteparse-parser').then((m) =>
    m.liteparseParser({
      bytes: fixtures.arabicPdf,
      mimeType: 'application/pdf',
      fileName: 'arabic.pdf',
    }),
  )
  assert.equal(parsed.ok, true)
  if (!parsed.ok) return

  const pdfContact = extractCandidateContact(parsed.text)
  assert.equal(pdfContact.name, 'أحمد حسن')
  assert.equal(pdfContact.email, 'ahmed.hassan@example.com')
  assert.equal(pdfContact.phone, '+966501234567')

  const blind = blindScreenCvText(parsed.text)
  assert.ok(!blind.blindText.includes(pdfContact.email ?? '___'))
  assert.ok(!blind.blindText.includes('+966'))
})

test('extracts mixed-language contact details from DOCX fixture', async () => {
  const raw = MIXED_CV_PARAGRAPHS.join('\n')
  const contact = extractCandidateContact(raw)

  assert.equal(contact.name, 'سارة محمود')
  assert.equal(contact.email, 'sara.mahmoud@example.com')
  assert.equal(contact.phone, '+971509876543')
  assert.equal(contact.linkedin, null)

  const parsed = await import('../../src/lib/cv/liteparse-parser').then((m) =>
    m.liteparseParser({
      bytes: fixtures.mixedDocx,
      mimeType: DOCX_MIME,
      fileName: 'mixed.docx',
    }),
  )
  assert.equal(parsed.ok, true)
  if (!parsed.ok) return

  const docxContact = extractCandidateContact(parsed.text)
  assert.equal(docxContact.name, 'سارة محمود')
  assert.equal(docxContact.email, 'sara.mahmoud@example.com')
  assert.equal(docxContact.phone, '+971509876543')
})

test('avoids extracting year ranges and birth dates as phone numbers', () => {
  const raw = [
    'Sarah Connor',
    'Email: sarah.connor@example.com',
    'Work Experience: 2020-2024 at Cyberdyne Systems',
    'Education: 2015 - 2019',
    'Date of Birth: 1990-03-22',
    'Phone: +44 20 7946 0958',
  ].join('\n')

  const contact = extractCandidateContact(raw)
  assert.equal(contact.name, 'Sarah Connor')
  assert.equal(contact.email, 'sarah.connor@example.com')
  assert.equal(contact.phone, '+442079460958')
})

test('extracts 8 to 16 digit phone numbers with or without leading plus or 00', () => {
  const localPhone = extractCandidateContact('Jane Smith\njane@example.com\nPhone: 0100 555 0199')
  assert.equal(localPhone.phone, '01005550199')

  const intl00 = extractCandidateContact('Jane Smith\njane@example.com\nPhone: 0020 100 555 0199')
  assert.equal(intl00.phone, '00201005550199')

  const tooLong = extractCandidateContact('Jane Smith\njane@example.com\n12345678901234567890')
  assert.equal(tooLong.phone, null)

  const tooShort = extractCandidateContact('Jane Smith\njane@example.com\n2024')
  assert.equal(tooShort.phone, null)
})

test('normalizes linkedin URLs with or without protocol and www', () => {
  const c1 = extractCandidateContact('Ali Hassan\nali@example.com\nlinkedin.com/in/ali-hassan')
  assert.equal(c1.linkedin, 'https://linkedin.com/in/ali-hassan')

  const c2 = extractCandidateContact('Ali Hassan\nali@example.com\nhttps://www.linkedin.com/in/ali-hassan/')
  assert.equal(c2.linkedin, 'https://www.linkedin.com/in/ali-hassan/')

  const c3 = extractCandidateContact('Ali Hassan\nali@example.com\nLinkedIn: www.linkedin.com/company/acme')
  assert.equal(c3.linkedin, 'https://www.linkedin.com/company/acme')
})

test('skips headings, labels, job titles, and cluttered lines when detecting name', () => {
  const withTitle = extractCandidateContact(
    'Senior Backend Engineer\nCurriculum Vitae\nMohamed Ali\nmohamed@example.com',
  )
  assert.equal(withTitle.name, 'Mohamed Ali')

  const withHeading = extractCandidateContact(
    'سيرة ذاتية\nأحمد محمد علي\nahmed@example.com\nالمهارات\nReact Node.js',
  )
  assert.equal(withHeading.name, 'أحمد محمد علي')

  const withLabel = extractCandidateContact('Name: Karim Fahmy\nkarim@example.com')
  assert.equal(withLabel.name, null)

  const beyond8Lines = extractCandidateContact(
    [
      'curriculum vitae',
      'email: a@b.com',
      '2020-2024',
      'experience',
      'skills',
      'john @ example',
      'linkedin.com/in/x',
      '1990-01-01',
      'Tarek Mostafa',
    ].join('\n'),
  )
  assert.equal(beyond8Lines.name, null)
})

test('returns all null fields for empty or blank input', () => {
  assert.deepEqual(extractCandidateContact(''), {
    name: null,
    email: null,
    phone: null,
    linkedin: null,
  })
  assert.deepEqual(extractCandidateContact('   \n\n  '), {
    name: null,
    email: null,
    phone: null,
    linkedin: null,
  })
})