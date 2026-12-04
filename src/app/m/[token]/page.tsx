import ManagerIntakeView from '@/components/ManagerIntakeView'
import { loadManagerIntakeFormByToken } from '@/lib/manager-intake'

export default async function ManagerIntakePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const form = await loadManagerIntakeFormByToken(token)
  return <ManagerIntakeView form={form} />
}