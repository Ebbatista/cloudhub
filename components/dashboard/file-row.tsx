import { Folder, File, Download, Loader2 } from 'lucide-react'
import type { StorageFile } from '@/lib/storage/types'

function formatSize(bytes: number | null) {
  if (bytes === null) return '—'
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB']
  let value = bytes / 1024
  let unitIndex = 0
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024
    unitIndex += 1
  }
  return `${value.toFixed(1)} ${units[unitIndex]}`
}

function formatDate(iso: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function FileRow({
  file,
  onOpenFolder,
  onDownload,
  downloading,
}: {
  file: StorageFile
  onOpenFolder: (file: StorageFile) => void
  onDownload: (file: StorageFile) => void
  downloading: boolean
}) {
  return (
    <div className="grid grid-cols-[1fr,auto,auto,auto] items-center gap-4 border-b border-cloud-100 px-4 py-3 last:border-0 hover:bg-cloud-50">
      <button
        type="button"
        onClick={() => file.isFolder && onOpenFolder(file)}
        disabled={!file.isFolder}
        className={`flex min-w-0 items-center gap-2.5 text-left text-sm ${
          file.isFolder ? 'text-ink hover:underline' : 'cursor-default text-ink'
        }`}
      >
        {file.isFolder ? (
          <Folder className="h-4 w-4 shrink-0 text-signal" />
        ) : (
          <File className="h-4 w-4 shrink-0 text-cloud-500" />
        )}
        <span className="truncate">{file.name}</span>
      </button>
      <span className="text-xs text-cloud-500">{formatSize(file.size)}</span>
      <span className="text-xs text-cloud-500">{formatDate(file.modifiedAt)}</span>
      {file.isFolder ? (
        <span className="w-8" />
      ) : (
        <button
          type="button"
          onClick={() => onDownload(file)}
          disabled={downloading}
          aria-label={`Baixar ${file.name}`}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-cloud-500 hover:bg-cloud-100 hover:text-ink disabled:opacity-50"
        >
          {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        </button>
      )}
    </div>
  )
}
