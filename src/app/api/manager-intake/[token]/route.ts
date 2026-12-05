import { NextResponse } from 'next/server'
import { loadManagerIntakeFormByToken } from '@/lib/manager-intake'

export const runtime = 'nodejs'

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const form = await loadManagerIntakeFormByToken(token)
  if (!form) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })

  return NextResponse.json({ ok: true, form })
}