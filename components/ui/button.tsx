import { forwardRef } from 'react'
import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

const VARIANT_CLASSES: Record<Variant, string> = {
  primary: 'bg-ink text-white hover:bg-black disabled:bg-cloud-300',
  secondary: 'bg-white text-ink border border-cloud-200 hover:bg-cloud-50 disabled:text-cloud-300',
  ghost: 'bg-transparent text-ink hover:bg-cloud-100 disabled:text-cloud-300',
  danger: 'bg-white text-danger border border-danger/30 hover:bg-red-50',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', loading, disabled, className = '', children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {loading ? 'Aguarde…' : children}
    </button>
  )
)
Button.displayName = 'Button'
