import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getProvider } from '@/lib/storage/registry'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const state = searchParams.get('state')
  const expectedState = request.cookies.get('gdrive_oauth_state')?.value

  const dashboardUrl = new URL('/dashboard', request.url)

  if (!code || !state || state !== expectedState) {
    dashboardUrl.searchParams.set('error', 'Falha na autenticação com o Google Drive.')
    return NextResponse.redirect(dashboardUrl)
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  try {
    const provider = getProvider('google_drive')
    const tokens = await provider.exchangeCode(code)

    const { error } = await supabase.from('storage_connections').upsert(
      {
        user_id: user.id,
        provider: 'google_drive',
        account_label: tokens.accountLabel,
        access_token: tokens.accessToken,
        refresh_token: tokens.refreshToken,
        expires_at: tokens.expiresAt,
        status: 'active',
      },
      { onConflict: 'user_id,provider,account_label' }
    )

    if (error) throw error
    dashboardUrl.searchParams.set('connected', 'google_drive')
  } catch {
    dashboardUrl.searchParams.set('error', 'Não foi possível conectar sua conta do Google Drive.')
  }

  const response = NextResponse.redirect(dashboardUrl)
  response.cookies.delete('gdrive_oauth_state')
  return response
}
