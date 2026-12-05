import { NextResponse } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { db } from '@/db'
import { candidates, decisionCards } from '@/db/schema'
import { loadShortlistLinkRecordByToken } from '@/lib/decision-card-store'
import { isUuid } from '@/lib/ids'
import { downloadCvBytes } from '@/lib/storage'

export const runtime = 'nodejs'

function bytesToStream(bytes: Uint8Array): ReadableStream<Uint8Array> {
  return new ReadableStream({
    start(controller) {
      controller.enqueue(bytes)
      controller.close()
    },
  })
}

function contentDisposition(disposition: 'inline' | 'attachment', fileName: string): string {
  const asciiFallback = fileName.replace(/[^\x20-\x7E]/g, '_').replace(/["\\]/g, '_')
  const encoded = encodeURIComponent(fileName)
  return `${disposition}; filename="${asciiFallback}"; filename*=UTF-8''${encoded}`
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string; candidateId: string }> },
) {
  const { token, candidateId } = await params

  const record = await loadShortlistLinkRecordByToken(token)
  if (!record) {
    return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })
  }

  if (!isUuid(candidateId)) {
    return NextResponse.json({ ok: false, error: 'candidate_not_found' }, { status: 404 })
  }

  const [shortlistedCard] = await db
    .select({ id: decisionCards.id })
    .from(decisionCards)
    .where(
      and(
        eq(decisionCards.candidateId, candidateId),
        eq(decisionCards.jobId, record.link.jobId),
        eq(decisionCards.workspaceId, record.link.workspaceId),
        eq(decisionCards.isShortlisted, true),
      ),
    )
    .limit(1)

  if (!shortlistedCard) {
    return NextResponse.json({ ok: false, error: 'candidate_not_found' }, { status: 404 })
  }

  const [candidate] = await db
    .select({
      storagePath: candidates.storagePath,
      fileName: candidates.fileName,
      mimeType: candidates.mimeType,
    })
    .from(candidates)
    .where(
      and(
        eq(candidates.id, candidateId),
        eq(candidates.jobId, record.link.jobId),
        eq(candidates.workspaceId, record.link.workspaceId),
      ),
    )
    .limit(1)

  if (!candidate) {
    return NextResponse.json({ ok: false, error: 'candidate_not_found' }, { status: 404 })
  }

  let bytes: Uint8Array
  try {
    bytes = await downloadCvBytes(candidate.storagePath)
  } catch {
    return NextResponse.json({ ok: false, error: 'cv_not_found' }, { status: 404 })
  }

  const url = new URL(request.url)
  const disposition = url.searchParams.get('download') === '1' ? 'attachment' : 'inline'

  return new Response(bytesToStream(bytes), {
    headers: {
      'Content-Type': candidate.mimeType,
      'Content-Disposition': contentDisposition(disposition, candidate.fileName),
      'Cache-Control': 'private, no-store',
    },
  })
}