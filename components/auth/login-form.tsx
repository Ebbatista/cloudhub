'use client'

import { useTransition } from 'react'
import { login } from '@/app/auth/actions'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export function LoginForm() {
  const [isPending, startTransition] = useTransition()

  return (
    <form
      action={(formData) => startTransition(() => login(formData))}
      className="space-y-4"
    >
      <Input label="Email" name="email" type="email" autoComplete="email" required />
      <Input label="Senha" name="password" type="password" autoComplete="current-password" required />
      <Button type="submit" className="w-full" loading={isPending}>
        Entrar
      </Button>
    </form>
  )
}
