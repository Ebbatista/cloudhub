import { createClient } from '@/lib/supabase/server'
import { getProvider } from './registry'
import type { StorageConnection } from './types'

/**
 * Loads a connection and, if its access token has expired, refreshes it
 * through the provider and persists the new token before returning.
 * Every API route should go through this instead of reading
 * storage_connections directly.
 */
export async function getFreshConnection(connectionId: string): Promise<StorageConnection> {
  const supabase = await createClient()

  const { data: row, error } = await supabase
    .from('storage_connections')
    .select('*')
    .eq('id', connectionId)
    .single()

  if (error || !row) {
    throw new Error('Conexão não encontrada.')
  }

  let connection: StorageConnection = {
    id: row.id,
    provider: row.provider,
    accountLabel: row.account_label,
    status: row.status,
    accessToken: row.access_token,
    refreshToken: row.refresh_token,
    expiresAt: row.expires_at,
  }

  if (connection.status === 'revoked') {
    throw new Error('Esta conexão foi revogada. Reconecte a conta.')
  }

  const isExpired = connection.expiresAt ? new Date(connection.expiresAt) <= new Date() : false

  if (isExpired && connection.refreshToken) {
    const provider = getProvider(connection.provider)
    try {
      const refreshed = await provider.refreshAccessToken(connection.refreshToken)
      connection = { ...connection, accessToken: refreshed.accessToken, expiresAt: refreshed.expiresAt }

      await supabase
        .from('storage_connections')
        .update({
          access_token: refreshed.accessToken,
          expires_at: refreshed.expiresAt,
          status: 'active',
        })
        .eq('id', connectionId)
    } catch {
      await supabase.from('storage_connections').update({ status: 'expired' }).eq('id', connectionId)
      throw new Error('A conexão expirou. Reconecte a conta para continuar.')
    }
  }

  return connection
}
