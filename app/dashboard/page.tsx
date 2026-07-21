import { createClient } from '@/lib/supabase/server'
import { ProviderGrid } from '@/components/dashboard/provider-grid'
import { ConnectionCard } from '@/components/dashboard/connection-card'
import { EmptyState } from '@/components/ui/empty-state'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; connected?: string }>
}) {
  const { error, connected } = await searchParams
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: connections } = await supabase
    .from('storage_connections')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: true })

  return (
    <div className="space-y-10">
      {error && (
        <p className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-danger">{error}</p>
      )}
      {connected && (
        <p className="rounded-lg bg-signal-light px-3.5 py-2.5 text-sm text-signal-dark">
          Conta conectada com sucesso.
        </p>
      )}

      <section>
        <h1 className="font-display text-2xl font-bold text-ink">Suas contas</h1>
        <p className="mt-1 text-sm text-cloud-500">
          Contas de armazenamento conectadas ao seu CloudHub.
        </p>

        <div className="mt-5">
          {connections && connections.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {connections.map((c) => (
                <ConnectionCard key={c.id} connection={c} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Nenhuma conta conectada ainda"
              description="Conecte uma conta abaixo para começar a navegar pelos seus arquivos."
            />
          )}
        </div>
      </section>

      <section>
        <h2 className="font-display text-lg font-bold text-ink">Conectar um provedor</h2>
        <p className="mt-1 text-sm text-cloud-500">
          Google Drive está disponível agora. Os outros chegam em breve.
        </p>
        <div className="mt-5">
          <ProviderGrid />
        </div>
      </section>
    </div>
  )
}
