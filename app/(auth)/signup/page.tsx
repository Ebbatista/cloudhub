import Link from 'next/link'
import { SignupForm } from '@/components/auth/signup-form'

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>
}) {
  const { error, message } = await searchParams

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink">Criar conta</h1>
      <p className="mt-1 text-sm text-cloud-500">Comece a organizar seus arquivos em nuvem.</p>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-danger">{error}</p>
      )}
      {message && (
        <p className="mt-4 rounded-lg bg-signal-light px-3.5 py-2.5 text-sm text-signal-dark">{message}</p>
      )}

      <div className="mt-6">
        <SignupForm />
      </div>

      <p className="mt-6 text-center text-sm text-cloud-500">
        Já tem conta?{' '}
        <Link href="/login" className="font-medium text-ink underline underline-offset-2">
          Entrar
        </Link>
      </p>
    </div>
  )
}
