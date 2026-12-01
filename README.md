# Metier Leads Tracker

Prospecção local com dados reais: escolha o que você vende, até 5 tipos de
negócio e qualquer cidade do mundo. O Metier Leads Tracker lista estabelecimentos,
destaca quem não tem site e prepara a abordagem para o WhatsApp.

## Link público

O app está publicado em **https://garimpa-prospeccao.onrender.com** (Render,
plano free). A versão pública usa OpenStreetMap e não permite conectar a chave do
Google pela interface. O workflow `.github/workflows/keepalive.yml` consulta
`/api/health` a cada 10 minutos para reduzir o tempo em que o serviço dorme.

## O que o app faz

- Busca dados reais no **Google Places API (New)** quando há uma chave configurada.
- Sem chave, usa **OpenStreetMap** (Nominatim + Overpass): também são dados reais,
  abertos e sem cadastro, mas com cobertura menor de telefone, site e avaliações.
- Sugere cidades enquanto você digita (Photon/OpenStreetMap) e preenche o campo
  com a cidade, o estado e o país escolhidos.
- Filtra por cidade, bairro, tipo de negócio, WhatsApp, Instagram e nota (quando a
  fonte oferece nota).
- Salva leads e anotações no navegador, acompanha status e exporta CSV.
- Monta uma mensagem de abordagem adaptada ao serviço escolhido.
- Permite escrever a **sua própria mensagem**, com atalhos como `{nome}`,
  `{primeiro_nome}`, `{cidade}`, `{categoria}` e `{servico}`, e salvá-la para usar
  em todos os leads. A mensagem gerada continua disponível na outra aba.
- Com o login ativo, ao chamar um lead no WhatsApp ele é **reservado**: some da
  busca de todos e fica na aba **Procurados**, só na conta de quem chamou.

Não existe modo demonstrativo nem lista fictícia: se a fonte falhar, o app mostra
o erro em vez de inventar resultados.

## Mensagem própria

1. Abra um lead e escolha a aba **Minha mensagem**.
2. Escreva o texto ou clique em **Usar modelo** para começar.
3. Use os atalhos `{nome}`, `{primeiro_nome}`, `{cidade}`, `{categoria}` e
   `{servico}` para personalizar automaticamente em cada lead.
4. Clique em **Salvar mensagem**. O texto fica no navegador e passa a ser usado
   por padrão no botão de WhatsApp da lista e do detalhe.

A aba **Gerada** continua disponível para a mensagem automática baseada no serviço
escolhido e nos sinais do lead.

## Login Google e Procurados

Com **SUPABASE_URL** e **SUPABASE_ANON_KEY** configurados, o app ativa o login
com Google e a reserva global de leads:

1. Qualquer pessoa pode buscar sem login.
2. Para abrir o WhatsApp de um lead, é preciso entrar com uma conta Google.
3. Ao abrir o WhatsApp, o lead é marcado como chamado: desaparece da busca de
   todos e aparece em **Procurados**, visível apenas para quem chamou.
4. Em **Procurados**, a própria pessoa pode **Devolver à busca** se quiser liberar
   o lead novamente.

A configuração leva poucos minutos e é gratuita: crie o projeto no Supabase,
rode o SQL, ative o provedor Google e preencha as duas variáveis. O passo a passo
completo, incluindo o SQL e o teste com duas contas, está em
[`SUPABASE.md`](SUPABASE.md).

O app também publica a [Política de Privacidade](privacidade.html) e os
[Termos de Uso](termos.html), exigidos na tela de consentimento do Google.

Sem essas variáveis, o login aparece como “ativação pendente” e o WhatsApp segue
funcionando sem reservar o lead — o app não quebra.

## Requisitos

- Python 3.10+ (somente biblioteca padrão).
- Navegador moderno.
- Opcional: chave da Google Places API (New) com faturamento ativo.

## Como rodar

Dentro desta pasta:

```powershell
python server.py
```

Abra <http://127.0.0.1:4174/>. Para outra porta:

```powershell
python server.py --port 4180
```

O servidor entrega os arquivos estáticos e as rotas `/api/*` na mesma origem,
por isso não é preciso um segundo processo.

## Google Places (opcional, recomendado)

1. No Google Cloud, ative a **Places API (New)** e configure o faturamento.
2. Crie uma chave de API com permissão para usar essa API.
3. No app, clique em **Conectar Google Places**, cole a chave e salve.

A chave é gravada em `garimpa/.env` como `GOOGLE_MAPS_API_KEY=...` e fica apenas
neste computador. Ela não vai para o `localStorage` nem para o repositório.

Na versão pública do Render, a chave não é configurada pelo app: defina
`GOOGLE_MAPS_API_KEY` nas variáveis de ambiente do serviço. Todos os visitantes
usariam a mesma chave; avalie custo e abuso antes de habilitar.

Também é possível copiar `.env.example` para `.env` e preencher manualmente.
Depois de alterar o arquivo, reinicie o servidor.

Sem chave, o OpenStreetMap continua funcionando. A fonte usada aparece no topo
dos resultados e no rodapé do app.

## Rotas do servidor

| Rota | Método | Descrição |
| --- | --- | --- |
| `/api/health` | GET | Informa se o Google e o login estão configurados e qual fonte será usada. |
| `/api/config` | GET | Entrega a URL e a chave pública do Supabase para o navegador. |
| `/api/cities` | GET | Sugere cidades para `q` (mínimo 2 caracteres) via Photon/OSM. |
| `/api/search` | GET | Busca real por `city`, `neighborhood`, `categories` e `source`; omite leads já procurados. |
| `/api/key` | POST | Valida o formato e salva a chave do Google no `.env` local. |

Parâmetros de `/api/search`:

- `city` (obrigatório): qualquer cidade do mundo; inclua estado/país se o nome
  for comum.
- `neighborhood` (opcional): refine a busca.
- `categories` (obrigatório): 1 a 5 IDs separados por vírgula (`salao`,
  `petshop`, `restaurante` etc. — veja `data.js`).
- `source` (opcional): `auto` (padrão), `google` ou `osm`.

## Limites e transparência

- **OpenStreetMap** é colaborativo. Muitos estabelecimentos não têm telefone,
  site, nota ou avaliações, e a cobertura varia muito por cidade e bairro.
  Os resultados do OSM não têm nota; o app mostra “sem nota na fonte”.
- **Google Places** pode não retornar todos os negócios e é cobrado por consulta.
  Cada tipo de negócio vira uma chamada de busca.
- **WhatsApp**: o app monta o link `wa.me` apenas quando o telefone tem DDI
  utilizável. Números locais sem código do país aparecem com aviso e não abrem
  um chat automaticamente. Confirme sempre se o número tem WhatsApp.
- **Cidades homônimas**: o Nominatim escolhe a melhor correspondência (cidade ou
  divisão administrativa) e o app mostra o nome resolvido acima dos resultados.
  Se estiver errado, inclua estado/país: “Springfield, Illinois”.
- **Sugestões de cidade**: usam o Photon (Komoot), alimentado pelo OpenStreetMap,
  e são dados reais. O texto digitado é enviado ao serviço público; a consulta
  começa com 2 caracteres, espera 350 ms e fica em cache local por 24 h.
- **Dados salvos**: leads, anotações, preferências e a sua mensagem ficam no
  `localStorage` deste navegador (`garimpa_saved_v2`, `garimpa_prefs_v2` e
  `metier_custom_message_v1`). As chaves antigas foram mantidas para não perder a
  lista já salva. O login identifica a conta para reservar leads em **Procurados**,
  mas não sincroniza “Meus leads” nem a mensagem entre dispositivos.
- **Procurados**: a tabela do Supabase guarda o ID do lead, o snapshot público do
  negócio e o ID da conta que chamou. A view pública usada pelo filtro expõe
  somente os IDs dos leads reservados; o histórico de cada pessoa é protegido por
  Row Level Security. Veja `SUPABASE.md`.
- **Atribuição OSM**: resultados do OpenStreetMap usam dados de
  [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

## Para produção

Antes de usar comercialmente, revise:

- Termos de uso do Google Maps Platform, incluindo restrições de cache,
  armazenamento e exportação de dados de lugares.
- LGPD e base legal para prospecção e contato comercial.
- Regras do WhatsApp para mensagens iniciadas por empresas.
- Limites e políticas de uso do Nominatim, do Photon (Komoot) e dos espelhos
  públicos do Overpass. Para volume, use um servidor Overpass próprio ou
  extratos `.osm.pbf`, e hospede sua instância do Photon.

A versão pública está no Render (plano free); para uso comercial com volume,
hospede o servidor e as fontes de dados em infraestrutura própria.

## Estrutura

```
garimpa/          (pasta e repositório mantidos por compatibilidade)
  index.html      interface
  styles.css      estilos
  app.js          busca, filtros, leads, CSV, mensagens e Procurados
  data.js         ofertas, categorias e status
  server.py       servidor + Google Places + OpenStreetMap
  SUPABASE.md     login Google, SQL e teste com duas contas
  render.yaml     blueprint do Render
  .env.example    modelo de variáveis (Google e Supabase)
  favicon.svg     ícone
```

## Solução de problemas

- **“Servidor local offline”**: rode `python server.py` dentro de `garimpa/` e
  recarregue a página.
- **“Nenhum servidor do OpenStreetMap respondeu”**: os espelhos públicos do
  Overpass oscilam. Tente de novo em instantes, informe um bairro para reduzir a
  área ou conecte o Google Places.
- **“O Google recusou a chave”**: confira a Places API (New), o faturamento e as
  restrições da chave no Google Cloud.
- **Login em “ativação pendente”**: faltam `SUPABASE_URL`/`SUPABASE_ANON_KEY` no
  servidor. Siga `SUPABASE.md`.
- **“Este lead já foi chamado por outra pessoa”**: a reserva é global de propósito;
  o lead só volta se a conta que chamou usar **Devolver à busca**.
- **Porta ocupada**: use `python server.py --port 4180`.
