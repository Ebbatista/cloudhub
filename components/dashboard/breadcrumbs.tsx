import { ChevronRight } from 'lucide-react'

export interface Crumb {
  id: string | null
  name: string
}

export function Breadcrumbs({
  crumbs,
  onNavigate,
}: {
  crumbs: Crumb[]
  onNavigate: (index: number) => void
}) {
  return (
    <nav className="flex flex-wrap items-center gap-1 text-sm">
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1
        return (
          <span key={`${crumb.id ?? 'root'}-${index}`} className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onNavigate(index)}
              disabled={isLast}
              className={
                isLast
                  ? 'font-medium text-ink'
                  : 'text-cloud-500 hover:text-ink hover:underline'
              }
            >
              {crumb.name}
            </button>
            {!isLast && <ChevronRight className="h-3.5 w-3.5 text-cloud-300" />}
          </span>
        )
      })}
    </nav>
  )
}
