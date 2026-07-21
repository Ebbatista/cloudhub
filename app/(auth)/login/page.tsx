import Link from 'next/link'
import { LoginForm } from '@/components/auth/login-form'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink">Entrar</h1>
      <p className="mt-1 text-sm text-cloud-500">Acesse seu painel de arquivos.</p>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-danger">{error}</p>
      )}

      <div className="mt-6">
        <LoginForm />
      </div>

      <p className="mt-6 text-center text-sm text-cloud-500">
        Não tem conta?{' '}
        <Link href="/signup" className="font-medium text-ink underline underline-offset-2">
          Criar conta
        </Link>
      </p>
    </div>
  )
}
