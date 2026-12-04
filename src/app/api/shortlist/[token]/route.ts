import { NextResponse } from 'next/server'
import { loadPublicShortlistByToken } from '@/lib/decision-card-store'

export const runtime = 'nodejs'

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const data = await loadPublicShortlistByToken(token)

  if (!data || data.shortlistedCount === 0) {
    return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })
  }

  return NextResponse.json({
    ok: true,
    jobTitle: data.jobTitle,
    uiLanguage: data.uiLanguage,
    aiDisclosure: data.aiDisclosure,
    shortlistedCount: data.shortlistedCount,
    candidates: data.candidates,
  })
}