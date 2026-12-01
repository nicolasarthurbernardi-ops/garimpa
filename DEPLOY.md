# Publicar o Metier Leads Tracker 24h (Render + GitHub)

O app precisa do `server.py` porque ele esconde a chave do Google e faz as
consultas ao OpenStreetMap/Photon. Por isso o deploy é um **Web Service Python**,
não apenas arquivos estáticos.

O caminho abaixo usa o **Render** com o plano gratuito e um keepalive do GitHub
Actions para reduzir o tempo em que o serviço dorme. O link fica no ar 24h, mas
o plano gratuito pode ter um cold start de até ~1 minuto após um período ocioso.

## Status atual

- Repositório: <https://github.com/nicolasarthurbernardi-ops/garimpa>
- Link: <https://garimpa-prospeccao.onrender.com>
- Nome exibido: **Metier Leads Tracker**. Repositório, blueprint e URL mantêm
  `garimpa` para não quebrar o deploy nem o link público.
- Blueprint: `garimpa`, com deploy automático a cada push.
- Keepalive: ativo; a variável `GARIMPA_URL` já está cadastrada e o workflow foi
  executado manualmente com sucesso.
- Login/Procurados: código pronto; ativa quando `SUPABASE_URL` e
  `SUPABASE_ANON_KEY` forem cadastradas no Render (veja `SUPABASE.md`).

As instruções abaixo servem para recriar o deploy ou publicar em outra conta.

## 1. Repro no GitHub

O repositório já existe e é público. Ele não contém segredos (`.env` e
`__pycache__` ficam de fora pelo `.gitignore`). Para recriar em outra conta:

```powershell
git init
git add .
git commit -m "Metier Leads Tracker com busca real e autocomplete de cidades"
gh repo create garimpa --public --source=. --remote=origin --push
```

Se o nome `garimpa` já existir na sua conta, use outro nome:

```powershell
gh repo create garimpa-app --public --source=. --remote=origin --push
```

## 2. Criar o serviço no Render

No deploy atual o Blueprint `garimpa` já foi aplicado. Para criar em outra conta:

1. Entre em <https://dashboard.render.com/> com a conta do GitHub.
2. Clique em **New +** → **Blueprint**.
3. Conecte o GitHub e escolha o repositório `garimpa`.
4. Confirme o arquivo `render.yaml` e clique em **Apply**.
5. Aguarde o build. O Render mostra a URL parecida com
   `https://garimpa-prospeccao.onrender.com`.

O `render.yaml` já configura:

- runtime Python 3.12;
- `python server.py --host 0.0.0.0` (o Render injeta a porta em `PORT`);
- health check em `/api/health`;
- `GARIMPA_PUBLIC=1`, que desativa a gravação da chave do Google pela interface;
- limites de 30 buscas/min e 240 sugestões/min por IP.

Se preferir criar manualmente, use **New + → Web Service**, runtime Python 3,
build `pip install -r requirements.txt` e start
`python server.py --host 0.0.0.0`.

## 3. Ativar o keepalive

O plano free do Render dorme após alguns minutos sem tráfego. O workflow
`.github/workflows/keepalive.yml` consulta `/api/health` a cada 10 minutos.
No deploy atual ele já está ativo, com a variável abaixo cadastrada. Para
reconfigurar em outra conta, cadastre a URL como variável do repositório:

```powershell
gh variable set GARIMPA_URL --body "https://garimpa-prospeccao.onrender.com"
```

Ou em **GitHub → Settings → Secrets and variables → Actions → Variables**.
O workflow também pode ser executado manualmente em **Actions → Manter o
Metier acordado → Run workflow**, ou pela linha de comando:

```powershell
gh workflow run keepalive.yml
gh run list --workflow keepalive.yml --limit 1
```

Observações:

- O keepalive gratuito não é um SLA. O GitHub pode atrasar execuções agendadas
  e desativa schedules após 60 dias sem atividade no repositório.
- Se quiser disponibilidade realmente imediata o tempo todo, use o plano pago
  **Starter** do Render ou outro host sempre ligado.
- O link continua existindo 24h no plano free; o que pode acontecer é a primeira
  requisição depois do sono demorar para responder.

## 4. Google Places na versão pública

A versão pública sobe apenas com OpenStreetMap. O botão de conectar chave fica
oculto e `POST /api/key` responde 403.

Se quiser habilitar o Google Places, configure `GOOGLE_MAPS_API_KEY` **nas
variáveis de ambiente do Render**. Atenção: todos os visitantes usarão a mesma
chave e o consumo será cobrado na sua conta. Antes disso, coloque autenticação,
cotas por usuário e revisão dos termos do Google/LGPD. Nunca comite o `.env`.

Não ative `GARIMPA_ALLOW_KEY_SAVE=1` em uma instância pública: qualquer pessoa
poderia trocar a chave usada pelo servidor.

## 5. Login Google e Procurados

O deploy fica completo com a busca pública. Para ativar o login com Google e a
reserva global de leads, siga `SUPABASE.md`. Resumo:

1. Crie um projeto gratuito no Supabase.
2. Rode o SQL de `SUPABASE.md` (tabela `lead_claims`, RLS e view
   `claimed_lead_ids`).
3. Crie o cliente OAuth no Google Cloud com o callback
   `https://SEU-PROJETO.supabase.co/auth/v1/callback`.
4. Ative o provedor Google no Supabase e cadastre a URL do Render em
   **Authentication → URL Configuration**.
5. No Render, adicione `SUPABASE_URL` e `SUPABASE_ANON_KEY` em **Environment** e
   salve. O serviço reinicia e `/api/config` passa a responder
   `authConfigured: true`.

O `render.yaml` já declara as duas variáveis com `sync: false`; os valores ficam
somente no painel do Render, nunca no repositório.

Para conferir depois do deploy:

```powershell
Invoke-RestMethod https://garimpa-prospeccao.onrender.com/api/health
Invoke-RestMethod https://garimpa-prospeccao.onrender.com/api/config
```

`/api/health` deve mostrar `"authConfigured": true` e `/api/config` deve trazer a
URL do projeto e a chave pública.

## 6. Atualizar o site

```powershell
git add .
git commit -m "Ajuste no Metier Leads Tracker"
git push
```

O Render faz o deploy automático a cada push (`autoDeploy: true`).

## 7. Limites e privacidade

- Os leads salvos, anotações e preferências ficam no `localStorage` de cada
  visitante; o servidor não mantém uma base de leads.
- Com o login ativo, o Supabase guarda apenas o ID do lead reservado, o snapshot
  público do negócio e o ID da conta que chamou. A view pública expõe somente os
  IDs reservados; o restante é protegido por Row Level Security.
- O Render registra logs de acesso (incluindo IP) conforme a política dele.
- As buscas usam Nominatim, Overpass e Photon públicos. Para volume, hospede
  instâncias próprias e revise as políticas de uso.
- A instância é aberta: qualquer pessoa com o link pode fazer buscas. Os limites
  por IP reduzem abuso, mas não substituem autenticação.
