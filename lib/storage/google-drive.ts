import { Readable } from 'stream'
import { google } from 'googleapis'
import type { StorageConnection, StorageFile, StorageProvider } from './types'

const SCOPES = [
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/userinfo.email',
]

function getOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  )
}

function driveClient(connection: StorageConnection) {
  const auth = getOAuthClient()
  auth.setCredentials({
    access_token: connection.accessToken,
    refresh_token: connection.refreshToken ?? undefined,
  })
  return google.drive({ version: 'v3', auth })
}

function toStorageFile(f: {
  id?: string | null
  name?: string | null
  mimeType?: string | null
  size?: string | null
  modifiedTime?: string | null
  iconLink?: string | null
}): StorageFile {
  return {
    id: f.id ?? '',
    name: f.name ?? 'Sem nome',
    mimeType: f.mimeType ?? 'application/octet-stream',
    size: f.size ? Number(f.size) : null,
    isFolder: f.mimeType === 'application/vnd.google-apps.folder',
    modifiedAt: f.modifiedTime ?? null,
    iconUrl: f.iconLink ?? null,
  }
}

export const googleDriveProvider: StorageProvider = {
  id: 'google_drive',

  getAuthUrl(state) {
    const auth = getOAuthClient()
    return auth.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: SCOPES,
      state,
    })
  },

  async exchangeCode(code) {
    const auth = getOAuthClient()
    const { tokens } = await auth.getToken(code)
    auth.setCredentials(tokens)

    const oauth2 = google.oauth2({ version: 'v2', auth })
    const { data: userInfo } = await oauth2.userinfo.get()

    if (!tokens.access_token) {
      throw new Error('O Google não retornou um access token.')
    }

    return {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token ?? null,
      expiresAt: tokens.expiry_date ? new Date(tokens.expiry_date).toISOString() : null,
      accountLabel: userInfo.email ?? 'Conta Google',
    }
  },

  async refreshAccessToken(refreshToken) {
    const auth = getOAuthClient()
    auth.setCredentials({ refresh_token: refreshToken })
    const { credentials } = await auth.refreshAccessToken()

    if (!credentials.access_token) {
      throw new Error('Não foi possível renovar o acesso ao Google Drive.')
    }

    return {
      accessToken: credentials.access_token,
      expiresAt: credentials.expiry_date
        ? new Date(credentials.expiry_date).toISOString()
        : null,
    }
  },

  async listFiles(connection, folderId) {
    const drive = driveClient(connection)
    const parent = folderId ?? 'root'
    const { data } = await drive.files.list({
      q: `'${parent}' in parents and trashed = false`,
      fields: 'files(id, name, mimeType, size, modifiedTime, iconLink)',
      orderBy: 'folder,name',
      pageSize: 200,
    })

    return (data.files ?? []).map(toStorageFile)
  },

  async downloadFile(connection, fileId) {
    const drive = driveClient(connection)
    const { data: meta } = await drive.files.get({ fileId, fields: 'name, mimeType' })
    const res = await drive.files.get({ fileId, alt: 'media' }, { responseType: 'stream' })

    const nodeStream = res.data as unknown as NodeJS.ReadableStream
    const stream = new ReadableStream({
      start(controller) {
        nodeStream.on('data', (chunk: Buffer) => controller.enqueue(chunk))
        nodeStream.on('end', () => controller.close())
        nodeStream.on('error', (err) => controller.error(err))
      },
    })

    return {
      stream,
      name: meta.name ?? 'arquivo',
      mimeType: meta.mimeType ?? 'application/octet-stream',
    }
  },

  async uploadFile(connection, folderId, file) {
    const drive = driveClient(connection)
    const { data } = await drive.files.create({
      requestBody: {
        name: file.name,
        parents: folderId ? [folderId] : undefined,
      },
      media: {
        mimeType: file.mimeType,
        body: Readable.from(file.buffer),
      },
      fields: 'id, name, mimeType, size, modifiedTime, iconLink',
    })

    return toStorageFile(data)
  },
}
