import { type EmailOtpType } from '@supabase/supabase-js'
import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// Handles the confirmation link sent by Supabase after signup.
// Supabase's current default email templates use the PKCE flow, which
// lands here with a `code` param. Older/implicit-flow templates send
// `token_hash` + `type` instead — support both so this keeps working
// regardless of which template style the project is set to.
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const next = searchParams.get('next') ?? '/dashboard'

  const supabase = await createClient()

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(new URL(next, request.url))
    }
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
    if (!error) {
      return NextResponse.redirect(new URL(next, request.url))
    }
  }

  const url = new URL('/login', request.url)
  url.searchParams.set('error', 'Link inválido ou expirado. Faça login novamente.')
  return NextResponse.redirect(url)
}
