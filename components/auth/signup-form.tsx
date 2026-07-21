'use client'

import { useTransition } from 'react'
import { signup } from '@/app/auth/actions'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export function SignupForm() {
  const [isPending, startTransition] = useTransition()

  return (
    <form
      action={(formData) => startTransition(() => signup(formData))}
      className="space-y-4"
    >
      <Input label="Nome completo" name="fullName" type="text" autoComplete="name" required />
      <Input label="Email" name="email" type="email" autoComplete="email" required />
      <Input
        label="Senha"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
      />
      <Button type="submit" className="w-full" loading={isPending}>
        Criar conta
      </Button>
    </form>
  )
}
