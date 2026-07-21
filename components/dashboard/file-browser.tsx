'use client'

import { useCallback, useEffect, useState } from 'react'
import { Loader2, FolderOpen } from 'lucide-react'
import type { StorageFile } from '@/lib/storage/types'
import { Breadcrumbs, type Crumb } from './breadcrumbs'
import { FileRow } from './file-row'
import { UploadButton } from './upload-button'
import { EmptyState } from '@/components/ui/empty-state'

export function FileBrowser({
  connectionId,
  disabled,
}: {
  connectionId: string
  disabled: boolean
}) {
  const [crumbs, setCrumbs] = useState<Crumb[]>([{ id: null, name: 'Meu Drive' }])
  const [files, setFiles] = useState<StorageFile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  const currentFolderId = crumbs[crumbs.length - 1].id

  const loadFiles = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const search = currentFolderId ? `?folderId=${encodeURIComponent(currentFolderId)}` : ''
      const res = await fetch(`/api/storage/${connectionId}/files${search}`)
      const body = await res.json()
      if (!res.ok) throw new Error(body.error ?? 'Erro ao carregar arquivos.')
      setFiles(body.files)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar arquivos.')
    } finally {
      setLoading(false)
    }
  }, [connectionId, currentFolderId])

  useEffect(() => {
    if (!disabled) loadFiles()
  }, [loadFiles, disabled])

  function openFolder(file: StorageFile) {
    setCrumbs((prev) => [...prev, { id: file.id, name: file.name }])
  }

  function navigateTo(index: number) {
    setCrumbs((prev) => prev.slice(0, index + 1))
  }

  async function downloadFile(file: StorageFile) {
    setDownloadingId(file.id)
    try {
      const res = await fetch(`/api/storage/${connectionId}/files/${file.id}`)
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error ?? 'Erro ao baixar arquivo.')
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = file.name
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao baixar arquivo.')
    } finally {
      setDownloadingId(null)
    }
  }

  if (disabled) {
    return (
      <EmptyState
        icon={<FolderOpen className="h-6 w-6" />}
        title="Conexão indisponível"
        description="Esta conexão expirou ou foi revogada. Reconecte a conta na página anterior para continuar navegando."
      />
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <Breadcrumbs crumbs={crumbs} onNavigate={navigateTo} />
        <UploadButton
          connectionId={connectionId}
          folderId={currentFolderId}
          onUploaded={loadFiles}
          onError={setError}
        />
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-danger">{error}</p>
      )}

      <div className="mt-4 overflow-hidden rounded-xl border border-cloud-200 bg-white">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-cloud-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Carregando arquivos…
          </div>
        ) : files.length === 0 ? (
          <EmptyState
            icon={<FolderOpen className="h-6 w-6" />}
            title="Esta pasta está vazia"
            description="Envie um arquivo para começar."
          />
        ) : (
          <div>
            {files.map((file) => (
              <FileRow
                key={file.id}
                file={file}
                onOpenFolder={openFolder}
                onDownload={downloadFile}
                downloading={downloadingId === file.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
