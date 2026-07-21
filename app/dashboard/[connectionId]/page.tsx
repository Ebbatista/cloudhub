import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { FileBrowser } from '@/components/dashboard/file-browser'
import Link from 'next/link'

export default async function ConnectionPage({
  params,
}: {
  params: Promise<{ connectionId: string }>
}) {
  const { connectionId } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: connection } = await supabase
    .from('storage_connections')
    .select('*')
    .eq('id', connectionId)
    .eq('user_id', user!.id)
    .single()

  if (!connection) {
    notFound()
  }

  return (
    <div>
      <Link href="/dashboard" className="text-sm text-cloud-500 hover:text-ink">
        ← Voltar
      </Link>
      <h1 className="mt-2 font-display text-2xl font-bold text-ink">{connection.account_label}</h1>
      <div className="mt-6">
        <FileBrowser connectionId={connection.id} disabled={connection.status !== 'active'} />
      </div>
    </div>
  )
}
