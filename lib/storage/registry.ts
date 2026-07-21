import { googleDriveProvider } from './google-drive'
import type { StorageProvider, StorageProviderId } from './types'

// Add new providers here as they're implemented — nothing else in the
// app (UI, API routes, connection refresh) needs to change.
const providers: Partial<Record<StorageProviderId, StorageProvider>> = {
  google_drive: googleDriveProvider,
}

export function getProvider(id: StorageProviderId): StorageProvider {
  const provider = providers[id]
  if (!provider) {
    throw new Error(`O provedor "${id}" ainda não está disponível.`)
  }
  return provider
}

export function isProviderAvailable(id: StorageProviderId): boolean {
  return Boolean(providers[id])
}
