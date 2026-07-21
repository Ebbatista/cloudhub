'use client'

import { useRef, useState } from 'react'
import { Upload, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

const MAX_SIZE_BYTES = 100 * 1024 * 1024

export function UploadButton({
  connectionId,
  folderId,
  onUploaded,
  onError,
}: {
  connectionId: string
  folderId: string | null
  onUploaded: () => void
  onError: (message: string) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  async function handleFiles(files: FileList | null) {
    const file = files?.[0]
    if (!file) return

    if (file.size > MAX_SIZE_BYTES) {
      onError('Este arquivo passa do limite de 100MB por envio.')
      return
    }

    const formData = new FormData()
    formData.append('file', file)
    if (folderId) formData.append('folderId', folderId)

    setUploading(true)
    try {
      const res = await fetch(`/api/storage/${connectionId}/files`, {
        method: 'POST',
        body: formData,
      })
      const body = await res.json()
      if (!res.ok) {
        throw new Error(body.error ?? 'Não foi possível enviar o arquivo.')
      }
      onUploaded()
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Não foi possível enviar o arquivo.')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <Button
        variant="secondary"
        onClick={() => inputRef.current?.click()}
        loading={uploading}
      >
        {!uploading && <Upload className="h-4 w-4" />}
        Enviar arquivo
      </Button>
    </>
  )
}
