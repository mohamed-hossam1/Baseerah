import ShortlistShareView from '@/components/ShortlistShareView'
import { loadPublicShortlistByToken } from '@/lib/decision-card-store'

export default async function ShortlistPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const data = await loadPublicShortlistByToken(token)
  return <ShortlistShareView data={data} />
}