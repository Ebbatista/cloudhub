import { forwardRef } from 'react'
import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, id, className = '', ...props }, ref) => (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      <input
        ref={ref}
        id={id}
        className={`w-full rounded-lg border border-cloud-200 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-cloud-500 focus:border-signal focus:outline-none focus:ring-1 focus:ring-signal ${className}`}
        {...props}
      />
    </label>
  )
)
Input.displayName = 'Input'
