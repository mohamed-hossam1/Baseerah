import { createHash, randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { db } from '@/db'
import { candidates } from '@/db/schema'
import { serializeCandidate } from '@/lib/candidates'
import { blindScreenCvText } from '@/lib/cv/blind-screening'
import { extractCandidateContact } from '@/lib/cv/contact-extractor'
import { liteparseParser } from '@/lib/cv/liteparse-parser'
import { loadOwnedJob, requireUser } from '@/lib/jobs'
import { buildStoragePath, uploadCvBytes } from '@/lib/storage'

export const runtime = 'nodejs'

const MAX_FILE_BYTES = 10 * 1024 * 1024

function sha256(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex')
}

function isFileLike(value: unknown): value is File {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as File).arrayBuffer === 'function' &&
    typeof (value as File).name === 'string'
  )
}

export async function POST(request: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const user = await requireUser()
  if (!user) return NextResponse.json({ ok: false, error: 'unauthenticated' }, { status: 401 })

  const { jobId } = await params
  const job = await loadOwnedJob(jobId, user.id)
  if (!job) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })

  if (job.status !== 'matrix_approved') {
    return NextResponse.json({ ok: false, error: 'matrix_not_approved' }, { status: 400 })
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_body' }, { status: 400 })
  }

  const consent = form.get('consentConfirmed')
  if (consent !== 'true') {
    return NextResponse.json({ ok: false, error: 'consent_required' }, { status: 400 })
  }

  const file = form.get('file')
  if (!isFileLike(file)) {
    return NextResponse.json({ ok: false, error: 'file_required' }, { status: 400 })
  }

  if (file.size <= 0) {
    return NextResponse.json({ ok: false, error: 'empty_file' }, { status: 400 })
  }
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ ok: false, error: 'file_too_large' }, { status: 400 })
  }

  const bytes = new Uint8Array(await file.arrayBuffer())
  const fileHash = sha256(bytes)
  const candidateId = randomUUID()
  const storagePath = buildStoragePath({
    workspaceId: user.id,
    jobId,
    candidateId,
    fileName: file.name,
  })
  const mimeType = file.type || 'application/octet-stream'

  // Duplicate detection within the same job.
  const [duplicate] = await db
    .select()
    .from(candidates)
    .where(
      and(
        eq(candidates.jobId, jobId),
        eq(candidates.workspaceId, user.id),
        eq(candidates.fileHash, fileHash),
      ),
    )
    .limit(1)

  if (duplicate) {
    const [created] = await db
      .insert(candidates)
      .values({
        id: candidateId,
        jobId,
        workspaceId: user.id,
        fileName: file.name,
        mimeType,
        fileSize: file.size,
        fileHash,
        storagePath: duplicate.storagePath,
        consentConfirmed: true,
        status: 'error',
        errorCode: 'duplicate_file',
        errorMessage: 'This file has already been uploaded to this job.',
        isDuplicate: true,
        duplicateOfCandidateId: duplicate.id,
      })
      .returning()
    return NextResponse.json({ ok: true, candidate: serializeCandidate(created) })
  }

  // Store the original bytes privately, then process.
  try {
    await uploadCvBytes({
      workspaceId: user.id,
      jobId,
      candidateId,
      fileName: file.name,
      bytes,
      contentType: mimeType,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'storage_error'
    const [created] = await db
      .insert(candidates)
      .values({
        id: candidateId,
        jobId,
        workspaceId: user.id,
        fileName: file.name,
        mimeType,
        fileSize: file.size,
        fileHash,
        storagePath,
        consentConfirmed: true,
        status: 'error',
        errorCode: 'storage_error',
        errorMessage: message,
      })
      .returning()
    return NextResponse.json({ ok: true, candidate: serializeCandidate(created) })
  }

  const [inserted] = await db
    .insert(candidates)
    .values({
      id: candidateId,
      jobId,
      workspaceId: user.id,
      fileName: file.name,
      mimeType,
      fileSize: file.size,
      fileHash,
      storagePath,
      consentConfirmed: true,
      status: 'parsing',
    })
    .returning()

  const parsed = await liteparseParser({ bytes, mimeType, fileName: file.name })
  if (!parsed.ok) {
    const [failed] = await db
      .update(candidates)
      .set({
        status: 'error',
        errorCode: parsed.errorCode,
        errorMessage: parsed.message,
        updatedAt: new Date(),
      })
      .where(and(eq(candidates.id, candidateId), eq(candidates.workspaceId, user.id)))
      .returning()
    return NextResponse.json({ ok: true, candidate: serializeCandidate(failed) })
  }

  const contact = extractCandidateContact(parsed.text)
  const blind = blindScreenCvText(parsed.text)
  const [ready] = await db
    .update(candidates)
    .set({
      status: 'ready',
      blindText: blind.blindText,
      redactionStats: blind.redactionStats,
      rawTextLength: parsed.text.length,
      contactName: contact.name,
      contactEmail: contact.email,
      contactPhone: contact.phone,
      contactLinkedin: contact.linkedin,
      updatedAt: new Date(),
    })
    .where(and(eq(candidates.id, candidateId), eq(candidates.workspaceId, user.id)))
    .returning()

  return NextResponse.json({ ok: true, candidate: serializeCandidate(ready ?? inserted) })
}