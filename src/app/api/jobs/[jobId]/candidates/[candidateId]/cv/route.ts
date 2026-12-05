import { NextResponse } from 'next/server'
import { loadOwnedJob, requireUser } from '@/lib/jobs'
import { loadOwnedCandidate } from '@/lib/screening'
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
  { params }: { params: Promise<{ jobId: string; candidateId: string }> },
) {
  const user = await requireUser()
  if (!user) return NextResponse.json({ ok: false, error: 'unauthenticated' }, { status: 401 })

  const { jobId, candidateId } = await params
  const job = await loadOwnedJob(jobId, user.id)
  if (!job) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })

  const candidate = await loadOwnedCandidate(jobId, candidateId, user.id)
  if (!candidate) return NextResponse.json({ ok: false, error: 'candidate_not_found' }, { status: 404 })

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