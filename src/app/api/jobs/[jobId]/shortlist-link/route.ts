import { randomBytes } from 'node:crypto'
import { NextResponse } from 'next/server'
import { db } from '@/db'
import { shortlistLinks } from '@/db/schema'
import { loadOwnedJob, requireUser } from '@/lib/jobs'
import { loadDecisionCardMap } from '@/lib/decision-card-store'

export const runtime = 'nodejs'

export async function POST(_request: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const user = await requireUser()
  if (!user) return NextResponse.json({ ok: false, error: 'unauthenticated' }, { status: 401 })

  const { jobId } = await params
  const job = await loadOwnedJob(jobId, user.id)
  if (!job) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })

  const cardMap = await loadDecisionCardMap(jobId, user.id)
  const hasShortlisted = Object.values(cardMap).some((card) => card.isShortlisted)
  if (!hasShortlisted) {
    return NextResponse.json({ ok: false, error: 'no_shortlisted_candidates' }, { status: 400 })
  }

  const token = randomBytes(24).toString('base64url')
  const now = new Date()

  const [link] = await db
    .insert(shortlistLinks)
    .values({
      jobId,
      workspaceId: user.id,
      token,
      isActive: true,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: shortlistLinks.jobId,
      set: {
        token,
        isActive: true,
        updatedAt: now,
      },
    })
    .returning()

  return NextResponse.json({
    ok: true,
    token: link.token,
    url: `/s/${link.token}`,
  })
}