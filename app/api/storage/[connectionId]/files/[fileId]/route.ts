import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getFreshConnection } from '@/lib/storage/connection'
import { getProvider } from '@/lib/storage/registry'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ connectionId: string; fileId: string }> }
) {
  const { connectionId, fileId } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
  }

  const { data: owned } = await supabase
    .from('storage_connections')
    .select('id')
    .eq('id', connectionId)
    .eq('user_id', user.id)
    .single()

  if (!owned) {
    return NextResponse.json({ error: 'Conexão não encontrada.' }, { status: 404 })
  }

  try {
    const connection = await getFreshConnection(connectionId)
    const provider = getProvider(connection.provider)
    const { stream, name, mimeType } = await provider.downloadFile(connection, fileId)

    return new NextResponse(stream, {
      headers: {
        'Content-Type': mimeType,
        'Content-Disposition': `attachment; filename="${encodeURIComponent(name)}"`,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao baixar arquivo.'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
