# CloudHub

Painel único para conectar e gerenciar contas de armazenamento em nuvem
(Google Drive funcionando hoje; Dropbox, OneDrive, Box, MEGA e TeraBox
com estrutura pronta para entrar aos poucos).

## Stack

- Next.js 14 (App Router) + TypeScript + Tailwind CSS
- Supabase (Auth com email/senha + Postgres com RLS)
- `googleapis` para a integração com o Google Drive

## Setup local

1. **Instalar dependências**
   ```bash
   npm install
   ```

2. **Banco de dados** — no seu projeto Supabase, rode a migration:
   ```bash
   # cole o conteúdo de 001_schema_inicial.sql no SQL Editor do Supabase
   ```

3. **Google Cloud Console**
   - Crie um projeto e ative a **Google Drive API**.
   - Crie credenciais OAuth 2.0 (tipo "Aplicativo da Web").
   - Em "URIs de redirecionamento autorizados", adicione:
     `http://localhost:3000/api/storage/google-drive/callback` (dev) e a
     URL de produção equivalente.

4. **Variáveis de ambiente** — copie `.env.example` para `.env.local` e
   preencha:
   - `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` — em
     Supabase → Settings → API.
   - `NEXT_PUBLIC_SITE_URL` — `http://localhost:3000` em dev.
   - `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — do passo 3.
   - `GOOGLE_REDIRECT_URI` — a mesma URL de callback cadastrada no passo 3.

5. **Rodar**
   ```bash
   npm run dev
   ```

## Estrutura

```
app/
  (auth)/login, signup        — telas de autenticação
  auth/actions.ts             — server actions (login, signup, signOut)
  auth/confirm/route.ts       — confirma o link de verificação de email
  dashboard/                  — lista de conexões + navegador de arquivos
  api/storage/
    google-drive/connect      — inicia o OAuth do Google Drive
    google-drive/callback     — troca o code por tokens e salva a conexão
    [connectionId]/disconnect — remove uma conexão
    [connectionId]/files      — lista (GET) e envia (POST) arquivos
    [connectionId]/files/[fileId] — baixa um arquivo (GET)
lib/
  supabase/                   — clients de browser, server e middleware
  storage/
    types.ts                  — contrato StorageProvider (comum a todos os provedores)
    registry.ts                — mapeia provider -> implementação
    google-drive.ts            — implementação para o Google Drive
    connection.ts               — busca conexão e renova o token se expirado
components/
  auth/       — formulários de login e cadastro
  dashboard/  — grid de provedores, cartão de conexão, navegador de arquivos
  ui/         — Button, Input, EmptyState
```

## Adicionando um novo provedor (Dropbox, OneDrive, etc.)

1. Implemente a interface `StorageProvider` (em `lib/storage/types.ts`) num
   novo arquivo, ex. `lib/storage/dropbox.ts`.
2. Registre em `lib/storage/registry.ts`.
3. Marque `available: true` para o provedor em `ALL_PROVIDERS`
   (`lib/storage/types.ts`).
4. Crie as rotas `app/api/storage/<provider>/connect` e `.../callback`
   seguindo o padrão do Google Drive.

Nenhuma outra parte do app (dashboard, navegador de arquivos, upload/download)
precisa mudar — todas consomem a interface comum.

## Notas de segurança para produção

- Os tokens de acesso/refresh hoje são salvos em texto puro em
  `storage_connections`, como no schema original. Antes de ir para produção,
  considere criptografá-los (ex. `pgsodium`/`pgcrypto` no Supabase, ou
  criptografia na aplicação antes do insert).
- O upload atual tem limite de 100MB por arquivo (ajustável em
  `next.config.mjs` e nas rotas de API).
