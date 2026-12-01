# Login com Google e leads Procurados

O Metier Leads Tracker usa **Supabase Auth** (login com Google) e uma tabela
`lead_claims` para reservar o lead chamado. Enquanto `SUPABASE_URL` e
`SUPABASE_ANON_KEY` não estiverem configurados, a busca e o WhatsApp continuam
funcionando, mas o login fica em “ativação pendente” e nenhum lead é reservado.

> **Use um projeto Supabase novo e exclusivo do Metier Leads Tracker.** Não
> reutilize o projeto, as chaves ou as tabelas de outro app (como o `v-trace`):
> cada aplicação deve ter o seu próprio projeto, banco e credenciais.

## O que acontece quando está ativo

1. A busca é pública; qualquer pessoa pode consultar.
2. Para abrir o WhatsApp de um lead, é preciso entrar com Google.
3. Ao abrir o WhatsApp, o app grava o lead em `lead_claims` com o `user_id` da
   conta. A partir daí:
   - o lead some da busca de **todas** as contas (filtro no navegador e no
     servidor);
   - o lead aparece em **Procurados**, somente para quem chamou;
   - a mesma conta pode devolver o lead à busca quando quiser.
4. Se duas pessoas clicarem ao mesmo tempo, a chave primária `lead_id` garante
   que só uma reserva vence; a outra recebe o aviso de que o lead já foi chamado.

A `anon key` do Supabase é pública por natureza (vai no navegador). Nunca coloque
a `service_role` no site, no repositório ou no Render.

---

## 1. Criar o projeto no Supabase (grátis)

1. Acesse <https://supabase.com> e entre com GitHub ou e-mail.
2. **New project** (crie um projeto novo, separado de qualquer outro app):
   - nome: `metier-leads` (ou outro);
   - senha do banco: guarde onde quiser;
   - região: a mais próxima dos usuários (ex.: South America / São Paulo).
3. Espere o projeto terminar de provisionar (~2 minutos).

## 2. Criar a tabela, as políticas e a view

No Supabase, abra **SQL Editor → New query**, cole o SQL abaixo e clique em
**Run**:

```sql
-- Quem chamou cada lead. O snapshot do lead fica junto para o histórico.
create table if not exists public.lead_claims (
  lead_id text primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lead jsonb not null,
  claimed_at timestamptz not null default now()
);

alter table public.lead_claims enable row level security;

drop policy if exists "own claims select" on public.lead_claims;
drop policy if exists "own claims insert" on public.lead_claims;
drop policy if exists "own claims delete" on public.lead_claims;

create policy "own claims select"
  on public.lead_claims for select
  to authenticated
  using (auth.uid() = user_id);

create policy "own claims insert"
  on public.lead_claims for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "own claims delete"
  on public.lead_claims for delete
  to authenticated
  using (auth.uid() = user_id);

-- A view expõe somente os IDs reservados, para a busca esconder o lead de todos.
create or replace view public.claimed_lead_ids
with (security_invoker = false) as
select lead_id from public.lead_claims;

grant select on public.claimed_lead_ids to anon, authenticated;

-- Faz o PostgREST enxergar a tabela e a view na hora.
notify pgrst, 'reload schema';
```

> A view `claimed_lead_ids` mostra apenas IDs de leads, nunca nome, telefone ou
> e-mail de quem reservou. O app precisa dela pública para que um visitante sem
> login também não veja um lead já chamado.

## 3. Criar o login Google no Google Cloud

1. Acesse <https://console.cloud.google.com> e crie/selecione um projeto.
2. **APIs e serviços → Tela de consentimento OAuth**:
   - tipo **Externo**;
   - nome do app: `Metier Leads Tracker`, e-mail de suporte e de contato;
   - escopos: `openid`, `email`, `profile` (não precisa de escopo sensível);
   - em **Usuários de teste**, adicione o seu Gmail enquanto o app estiver em
     “Teste”. Para qualquer pessoa entrar, clique em **Publicar app**.
3. **APIs e serviços → Credenciais → Criar credenciais → ID do cliente OAuth**:
   - tipo: **Aplicativo da Web**;
   - origens JavaScript autorizadas:
     - `https://garimpa-prospeccao.onrender.com`
     - `http://localhost:4174` (opcional, para testar no computador)
   - URI de redirecionamento autorizado:
     - `https://SEU-PROJETO.supabase.co/auth/v1/callback`
       (troque `SEU-PROJETO` pelo ref que aparece na URL do Supabase)
4. Copie o **Client ID** e o **Client Secret**.

## 4. Ativar o Google no Supabase

1. **Authentication → Providers → Google**: ative e cole o Client ID e o
   Client Secret. Salve.
2. **Authentication → URL Configuration**:
   - **Site URL**: `https://garimpa-prospeccao.onrender.com`
   - **Redirect URLs**:
     - `https://garimpa-prospeccao.onrender.com/**`
     - `http://localhost:4174/**` (opcional)
3. **Project Settings → API**: copie:
   - **Project URL** → `SUPABASE_URL`
   - **anon public** (ou publishable) → `SUPABASE_ANON_KEY`

## 5. Configurar as variáveis

### No Render

1. Abra o serviço `garimpa-prospeccao` no Render.
2. **Environment → Add Environment Variable**:
   - `SUPABASE_URL` = `https://SEU-PROJETO.supabase.co`
   - `SUPABASE_ANON_KEY` = a chave pública copiada
3. **Save changes**. O Render reinicia sozinho; se não, use
   **Manual Sync / Deploy latest commit**.

> O `render.yaml` já declara as duas variáveis com `sync: false`; os valores
> ficam só no painel do Render, não no repositório.

### No computador (opcional)

Crie `garimpa/.env` (não versionado):

```env
SUPABASE_URL=https://SEU-PROJETO.supabase.co
SUPABASE_ANON_KEY=sua-chave-publica
```

Reinicie `python server.py --port 4174` e confira
<http://127.0.0.1:4174/api/config>: `authConfigured` deve ser `true`.

## 6. Testar com duas contas

1. Abra o site em uma janela normal e entre com a conta A.
2. Faça uma busca, clique em **Chamar no Zap** em um lead com WhatsApp.
   - O WhatsApp abre com a mensagem.
   - O lead some da lista e o contador **Procurados** aumenta.
3. Abra o site em uma janela anônima, entre com a conta B e faça a mesma busca.
   - O lead chamado não aparece.
   - **Procurados** da conta B está vazio.
4. Na conta A, abra **Procurados → Devolver à busca**. O lead volta a aparecer
   para as duas contas na próxima busca.

Se algo falhar, o console do navegador e a aba **Logs** do Render mostram o
motivo. Os erros mais comuns estão abaixo.

## Problemas comuns

| Sintoma | Causa provável | Correção |
|---|---|---|
| “Login ainda não ativado” | `SUPABASE_URL`/`SUPABASE_ANON_KEY` ausentes no Render | Preencha as variáveis e faça o deploy |
| `redirect_uri_mismatch` no Google | URI de callback diferente do Supabase | Cadastre `https://SEU-PROJETO.supabase.co/auth/v1/callback` |
| Volta para o site sem sessão | URL do site fora dos Redirect URLs | Inclua `https://garimpa-prospeccao.onrender.com/**` |
| “A tabela de Procurados ainda não existe” | SQL não rodou ou schema cache antigo | Rode o SQL de novo e `notify pgrst, 'reload schema'` |
| “As políticas de acesso não permitem reservar” | RLS sem as três políticas | Confira o passo 2 |
| Login Google bloqueado | App em modo Teste com conta fora da lista | Adicione o Gmail em usuários de teste ou publique o app |
| Lead não some para outra pessoa | View `claimed_lead_ids` sem `grant select` | Rode o `grant` do passo 2 |

## Observações

- **Privacidade**: a tabela guarda o snapshot público do negócio (nome,
  telefone, cidade) e o `user_id`; não guarda mensagens nem dados do WhatsApp.
  A view pública expõe somente `lead_id`.
- **Custo**: o plano gratuito do Supabase cobre com folga este uso. O Google
  OAuth não cobra pelo login.
- **Sem login configurado**, o app não bloqueia o WhatsApp: ele continua útil
  para quem só quer gerar a mensagem, mas sem reserva global.
- **Trocar de conta**: os leads chamados continuam reservados na conta original;
  “Meus leads” e a mensagem salva ficam no navegador.
