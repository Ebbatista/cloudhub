import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

// Middleware sends unauthenticated visitors to /login and authenticated
// ones straight to /dashboard, so the root route just picks a default.
//
// Safety net: if the Supabase project's Site URL / Redirect URLs aren't
// configured to point at /auth/confirm, the email confirmation link can
// land here instead with a `code` param. Handle it the same way so
// signup confirmation still works even with that misconfiguration.
export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>
}) {
  const { code } = await searchParams

  if (code) {
    const supabase = await createClient()
    await supabase.auth.exchangeCodeForSession(code)
  }

  redirect('/dashboard')
}
