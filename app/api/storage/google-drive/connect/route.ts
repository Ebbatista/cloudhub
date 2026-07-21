import { randomUUID } from 'crypto'
import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getProvider } from '@/lib/storage/registry'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  const provider = getProvider('google_drive')
  const state = randomUUID()
  const authUrl = provider.getAuthUrl(state)

  const response = NextResponse.redirect(authUrl)
  response.cookies.set('gdrive_oauth_state', state, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    maxAge: 600,
    path: '/',
  })
  return response
}
