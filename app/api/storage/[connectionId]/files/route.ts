import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getFreshConnection } from '@/lib/storage/connection'
import { getProvider } from '@/lib/storage/registry'

const MAX_SIZE_BYTES = 100 * 1024 * 1024

async function assertOwnership(connectionId: string, userId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('storage_connections')
    .select('id')
    .eq('id', connectionId)
    .eq('user_id', userId)
    .single()
  return Boolean(data)
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ connectionId: string }> }
) {
  const { connectionId } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
  }
  if (!(await assertOwnership(connectionId, user.id))) {
    return NextResponse.json({ error: 'Conexão não encontrada.' }, { status: 404 })
  }

  const folderId = request.nextUrl.searchParams.get('folderId')

  try {
    const connection = await getFreshConnection(connectionId)
    const provider = getProvider(connection.provider)
    const files = await provider.listFiles(connection, folderId)
    return NextResponse.json({ files })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao listar arquivos.'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ connectionId: string }> }
) {
  const { connectionId } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
  }
  if (!(await assertOwnership(connectionId, user.id))) {
    return NextResponse.json({ error: 'Conexão não encontrada.' }, { status: 404 })
  }

  const formData = await request.formData()
  const file = formData.get('file')
  const folderId = (formData.get('folderId') as string) || null

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Nenhum arquivo enviado.' }, { status: 400 })
  }
  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: 'Arquivo excede o limite de 100MB.' }, { status: 400 })
  }

  try {
    const connection = await getFreshConnection(connectionId)
    const provider = getProvider(connection.provider)
    const buffer = Buffer.from(await file.arrayBuffer())
    const uploaded = await provider.uploadFile(connection, folderId, {
      name: file.name,
      mimeType: file.type || 'application/octet-stream',
      buffer,
    })
    return NextResponse.json({ file: uploaded })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao enviar arquivo.'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
