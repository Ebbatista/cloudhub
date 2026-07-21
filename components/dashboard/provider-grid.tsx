import { ALL_PROVIDERS } from '@/lib/storage/types'

// Only Google Drive links to a real OAuth flow today. The rest render as
// disabled cards so the layout doesn't shift as providers come online —
// per lib/storage/registry.ts, wiring one up is a self-contained addition.
export function ProviderGrid() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {ALL_PROVIDERS.map((provider) =>
        provider.available ? (
          <a
            key={provider.id}
            href={`/api/storage/${provider.id.replace('_', '-')}/connect`}
            className="flex flex-col items-center gap-2 rounded-xl border border-cloud-200 bg-white px-4 py-5 text-center transition-colors hover:border-signal hover:bg-signal-light"
          >
            <ProviderMark label={provider.label} />
            <span className="text-sm font-medium text-ink">{provider.label}</span>
            <span className="text-xs text-signal-dark">Conectar</span>
          </a>
        ) : (
          <div
            key={provider.id}
            className="flex flex-col items-center gap-2 rounded-xl border border-cloud-200 bg-cloud-50 px-4 py-5 text-center opacity-60"
          >
            <ProviderMark label={provider.label} />
            <span className="text-sm font-medium text-ink">{provider.label}</span>
            <span className="text-xs text-cloud-500">Em breve</span>
          </div>
        )
      )}
    </div>
  )
}

function ProviderMark({ label }: { label: string }) {
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-ink/5 font-display text-sm font-bold text-ink">
      {label.charAt(0)}
    </div>
  )
}
