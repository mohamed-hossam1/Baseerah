import { createClient } from '@/lib/supabase/server'
import MarketingLandingPage from '@/features/marketing/ui/MarketingLandingPage'

export default async function Page() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return <MarketingLandingPage initialAuthenticated={Boolean(user)} />
}