'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface Connection {
  id: string
  provider: string
  account_label: string
  status: 'active' | 'expired' | 'revoked'
}

const STATUS_LABEL: Record<Connection['status'], string> = {
  active: 'Conectado',
  expired: 'Expirado — reconecte',
  revoked: 'Revogado',
}

const STATUS_DOT: Record<Connection['status'], string> = {
  active: 'bg-signal',
  expired: 'bg-warn',
  revoked: 'bg-danger',
}

export function ConnectionCard({ connection }: { connection: Connection }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [confirming, setConfirming] = useState(false)

  function handleDisconnect() {
    startTransition(async () => {
      const res = await fetch(`/api/storage/${connection.id}/disconnect`, { method: 'POST' })
      if (res.ok) {
        router.refresh()
      }
    })
  }

  return (
    <div className="flex items-center justify-between rounded-xl border border-cloud-200 bg-white px-4 py-4">
      <Link href={`/dashboard/${connection.id}`} className="flex-1 min-w-0">
        <p className="truncate text-sm font-medium text-ink">{connection.account_label}</p>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-cloud-500">
          <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[connection.status]}`} />
          {STATUS_LABEL[connection.status]}
        </p>
      </Link>

      {confirming ? (
        <div className="flex shrink-0 items-center gap-2">
          <Button variant="ghost" onClick={() => setConfirming(false)}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={handleDisconnect} loading={isPending}>
            Remover
          </Button>
        </div>
      ) : (
        <Button variant="ghost" onClick={() => setConfirming(true)}>
          Desconectar
        </Button>
      )}
    </div>
  )
}
