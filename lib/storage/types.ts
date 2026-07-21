export type StorageProviderId =
  | 'google_drive'
  | 'mega'
  | 'box'
  | 'dropbox'
  | 'onedrive'
  | 'terabox'

export interface StorageFile {
  id: string
  name: string
  mimeType: string
  size: number | null
  isFolder: boolean
  modifiedAt: string | null
  iconUrl?: string | null
}

export interface StorageConnection {
  id: string
  provider: StorageProviderId
  accountLabel: string
  status: 'active' | 'expired' | 'revoked'
  accessToken: string
  refreshToken: string | null
  expiresAt: string | null
}

export interface ExchangedTokens {
  accessToken: string
  refreshToken: string | null
  expiresAt: string | null
  accountLabel: string
}

export interface RefreshedTokens {
  accessToken: string
  expiresAt: string | null
}

export interface UploadInput {
  name: string
  mimeType: string
  buffer: Buffer
}

export interface DownloadResult {
  stream: ReadableStream
  name: string
  mimeType: string
}

// Every provider (Google Drive, Dropbox, OneDrive, Box, MEGA, TeraBox...)
// implements this same contract, so the UI and API routes never need to
// know which backend they're talking to.
export interface StorageProvider {
  id: StorageProviderId
  getAuthUrl(state: string): string
  exchangeCode(code: string): Promise<ExchangedTokens>
  refreshAccessToken(refreshToken: string): Promise<RefreshedTokens>
  listFiles(connection: StorageConnection, folderId?: string | null): Promise<StorageFile[]>
  downloadFile(connection: StorageConnection, fileId: string): Promise<DownloadResult>
  uploadFile(
    connection: StorageConnection,
    folderId: string | null,
    file: UploadInput
  ): Promise<StorageFile>
}

export interface ProviderMeta {
  id: StorageProviderId
  label: string
  available: boolean
}

// Order here drives the order shown in the "connect a provider" grid.
export const ALL_PROVIDERS: ProviderMeta[] = [
  { id: 'google_drive', label: 'Google Drive', available: true },
  { id: 'dropbox', label: 'Dropbox', available: false },
  { id: 'onedrive', label: 'OneDrive', available: false },
  { id: 'box', label: 'Box', available: false },
  { id: 'mega', label: 'MEGA', available: false },
  { id: 'terabox', label: 'TeraBox', available: false },
]
