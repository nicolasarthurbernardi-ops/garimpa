# Estado do Metier Leads Tracker

Atualizado em 01/12/2026.

## Visão

App de prospecção: o usuário escolhe o serviço que vende, de 1 a 5 tipos de
negócio e qualquer cidade do mundo. O Metier Leads Tracker consulta dados reais,
lista negócios sem site e prepara a abordagem no WhatsApp. Não há dados fictícios.
A pasta e o repositório continuam com o nome antigo (`garimpa`) para preservar o
link público e o deploy.

## Concluído

- `data.js` contém apenas ofertas, categorias e status (leads fictícios removidos).
- Busca real via `GET /api/search`:
  - Google Places API (New) quando `GOOGLE_MAPS_API_KEY` existe.
  - OpenStreetMap (Nominatim + Overpass) sem chave, com vários espelhos e cache.
- Autocomplete de cidade:
  - `GET /api/cities?q=...` usa Photon (OpenStreetMap), com cache de 24 h.
  - Consulta também a versão sem acento do termo (ex.: “São Paulo” → “Sao Paulo”)
    para a cidade não ficar atrás de pontos de interesse.
  - Filtra cidade, município, vila, distrito e localidade; prioriza nome exato e
    deduplica resultados.
  - Dropdown abaixo do campo com debounce de 350 ms, mínimo de 2 caracteres,
    cancelamento de requisições antigas, estado de carregamento e “nenhuma cidade”.
  - Seleção por clique e teclado (↑, ↓, Enter, Escape), ARIA combobox/listbox,
    foco preservado e fechamento ao clicar fora.
- Geolocalização mundial sem sufixo fixo de Brasil; o Nominatim prioriza cidade
  ou divisão administrativa em vez de um ponto comercial homônimo.
- Telefone internacional do Google; links `wa.me` só com DDI utilizável.
- Instagram/Facebook contam como “sem site”.
- Interface mostra a fonte usada, o lugar resolvido e avisos de cobertura.
- Modal para conectar/trocar a chave do Google, gravando no `.env` local.
- Meus leads com status, anotações, persistência em `localStorage` v2 e CSV.
- Filtros de WhatsApp, nota, oportunidade, Instagram e salvos; nota e ordenação
  por avaliações ficam ocultas quando a fonte é o OpenStreetMap.
- Drawer de detalhe, prévia do WhatsApp, mensagens adaptadas ao serviço e cópia.
- Rebranding visível para **Metier Leads Tracker** (título, cabeçalho, textos e
  documentação); pasta, repositório, blueprint e URL mantidos.
- Aba **Minha mensagem** no drawer:
  - editor com atalhos `{nome}`, `{primeiro_nome}`, `{cidade}`, `{categoria}` e
    `{servico}` inseridos no cursor;
  - prévia preenchida com os dados do lead atual;
  - salvamento automático em `localStorage` (`metier_custom_message_v1`) e botão
    explícito **Salvar mensagem**;
  - modelo inicial, limpeza e mensagem própria usada por padrão no WhatsApp da
    lista e do detalhe; a aba **Gerada** continua disponível.
- Corrigido o scroll do drawer: `#drawerContent`/`.drawer-inner` com altura
  definida e `.drawer-body` com `min-height: 0`, mantendo o rodapé visível.
- **Login com Google + Procurados** (backend real publicado e testado em
  01/12/2026):
  - Único provedor de login: **Google**. O app não tem login com GitHub/Git; o
    GitHub é usado apenas no repositório e no painel do Render.
  - `/api/config` entrega `supabaseUrl`, `supabaseAnonKey` e `authConfigured`;
    `/api/health` também informa `authConfigured`.
  - Supabase Auth no navegador (CDN supabase-js v2, PKCE, sessão persistente e
    `detectSessionInUrl`), botão de conta no cabeçalho e modal de login.
  - Ao clicar em **Chamar no Zap** com um número válido, o app exige login e
    reserva o lead em `lead_claims` antes de abrir o WhatsApp.
  - Reserva global: o lead some da busca de todos (filtro no cliente e em
    `/api/search`, com cache curto e backoff se o Supabase falhar) e aparece em
    **Procurados**, visível apenas para quem chamou.
  - **Devolver à busca** apaga a reserva da própria conta e libera o lead.
  - Se o login ainda não está configurado, o WhatsApp continua funcionando sem
    reserva; se o visitante fecha o login, a intenção fica pendente e é concluída
    depois do OAuth.
  - Aba Procurados com estatísticas, cards, ação de WhatsApp e estado vazio;
    navegação e modal responsivos no celular.
  - Projeto Supabase próprio e exclusivo deste app, separado do `v-trace` e de
    qualquer outro sistema (documentado em `SUPABASE.md`).
- **Backend real criado em 01/12/2026** (separado do `v-trace`):
  - projeto Supabase `metier-leads` (`vgwpggbtiimreynjfwsz`), região East US;
  - tabela `lead_claims`, RLS e view `claimed_lead_ids` aplicadas pelo SQL Editor;
  - provider Google ativado com cliente OAuth próprio do projeto
    `metier-leads-tracker` (status **Em produção**, escopos básicos de e-mail e
    perfil);
  - Site URL `https://garimpa-prospeccao.onrender.com` e URLs de retorno para
    produção, `localhost:4174/4175` e `127.0.0.1:4174/4175`;
  - `SUPABASE_URL` e `SUPABASE_ANON_KEY` gravados no `.env` local (ignorado pelo
    Git) e cadastrados no Render em 01/12/2026.
- Páginas públicas **Política de Privacidade** (`privacidade.html`) e **Termos de
  Uso** (`termos.html`), exigidas na tela de consentimento do Google, com links
  no rodapé do app.
- `SUPABASE.md` com SQL (tabela, RLS e view), Google Cloud, Supabase, Render e
  teste com duas contas.
- Layout responsivo, foco preso nos modais, Escape para fechar e atribuição
  “© OpenStreetMap contributors”.
- `README.md`, `.env.example` e `.gitignore`.
- Deploy público no Render com keepalive do GitHub Actions.

## Deploy público

- Repositório: https://github.com/nicolasarthurbernardi-ops/garimpa
- Link: https://garimpa-prospeccao.onrender.com
- Deploy de 01/12/2026 concluído com sucesso (21:59 GMT-3, 32 s), commit
  `0904564` e variáveis `SUPABASE_URL`/`SUPABASE_ANON_KEY`. A versão pública é
  `20261201-19`, com o título **Metier Leads Tracker** e as páginas legais.
- Web Service Python no Render (plano free), blueprint `garimpa`, deploy
  automático a cada push.
- `GARIMPA_PUBLIC=1`: esconde “Conectar Google Places” e bloqueia `POST /api/key`.
- Limites públicos: 30 buscas/min e 240 sugestões/min por IP.
- Keepalive: `.github/workflows/keepalive.yml` consulta `/api/health` a cada
  10 minutos; variável `GARIMPA_URL` configurada.

## Verificado

- `python -m py_compile server.py`
- `node --check app.js`
- `node --check data.js`
- `/api/cities` com acento e sem acento:
  - São Paulo: cidade primeiro, depois distritos/homônimos.
  - Springfield: 8 cidades de estados diferentes.
  - Lisboa: “Lisboa, Portugal”.
  - Miami: 8 resultados com estado/país.
  - Pato Branco, consulta curta, consulta longa e termo sem resultado.
- Cache de `/api/cities` responde em ~1 ms na repetição.
- Navegador: dropdown abre abaixo do campo, clique preenche a cidade, teclado
  navega e seleciona, Escape fecha, estado sem resultado aparece, ARIA correto e
  nenhum erro no console.
- Requisições canceladas pelo navegador não geram mais traceback no servidor.
- Busca real OSM em Lisboa e São Paulo (centenas de estabelecimentos).
- `/api/health` sem chave: `google:false`, `osm:true`, fonte `openstreetmap`.
- Link público: home 200, `/api/health` 200, `/api/cities` com 6 resultados para
  São Paulo, `POST /api/key` 403 e nenhum erro no console.
- Busca pública em Miami: 45 negócios sem site, 7 com WhatsApp e 3 só Instagram
  em 3,7 s; prévia do WhatsApp, lead salvo e CSV conferidos.
- Keepalive do GitHub Actions executado com sucesso (ping em 3 s).
- Navegador local (versão 20261201-14):
  - título, marca e textos do Metier Leads Tracker conferidos;
  - busca real em Miami com 206 negócios sem site e 39 com WhatsApp;
  - aba Minha mensagem, atalhos, prévia, salvamento automático e botão de salvar
    conferidos;
  - mensagem própria persistiu após recarregar e apareceu preenchida em outro
    lead e na prévia do WhatsApp;
  - mensagem gerada, “Outra versão” e cópia continuaram funcionando;
  - drawer com rolagem interna, rodapé visível e nenhum erro no console.
- Fluxo de login/Procurados testado com um mock local do Supabase (servidor na
  porta 4175, sem credenciais reais):
  - visitante deslogado: o clique no WhatsApp abre o modal e grava a intenção;
  - depois do login simulado, a reserva é concluída, o modal fecha e o WhatsApp
    abre com o aviso “Reservado em Procurados”;
  - o lead some da busca na hora, o contador sobe e o card aparece em Procurados
    com data, telefone e botão de WhatsApp;
  - **Devolver à busca** pede confirmação, apaga a reserva e zera o contador;
  - recarregar a página mantém a sessão e a lista;
  - sem Supabase configurado (porta 4174), a busca e o WhatsApp continuam
    funcionando e Procurados mostra “Login ainda não ativado”;
  - `/api/health` e `/api/config` respondem `authConfigured` corretamente com e
    sem variáveis;
  - filtro do servidor conferido: com variáveis de teste, `/api/search` não
    quebra quando o Supabase está inacessível e continua devolvendo leads.
- **Fluxo real publicado (01/12/2026, versão 20261201-19)**:
  - home pública com título Metier Leads Tracker, link do Google e páginas
    `privacidade.html`/`termos.html` respondendo 200;
  - `/api/health` com `authConfigured: true` e `/api/config` entregando o projeto
    Supabase real `metier-leads`;
  - login com uma conta Google real concluído pelo domínio público;
  - busca real em São Paulo (salão + pet shop) e clique em **Chamar no Zap**:
    o lead “Ateliê Well_MakeHair” foi reservado e abriu a prévia do WhatsApp com
    o aviso de reserva;
  - o lead apareceu em **Procurados** com data, telefone e botão de WhatsApp;
  - `/api/search` sem sessão, com a reserva ativa: 384 leads e
    `claimedFiltered: 1`, sem o lead reservado (filtro global conferido);
  - **Devolver à busca** pediu confirmação, apagou a reserva e zerou Procurados;
  - depois da devolução, `/api/search` voltou a listar o lead e a view
    `claimed_lead_ids` respondeu `[]`.
- Checagem visual em 390 px (iframe, versão 20261201-18):
  - cabeçalho quebra em duas linhas sem corte: marca, conta, fonte e ajuda na
    primeira; Buscar, Meus leads, Procurados e Como funciona na segunda;
  - hero, console, cards de Procurados e modal de login cabem na largura;
  - `#procurados` e `#meus-leads` posicionam a seção certa abaixo do cabeçalho
    (corrigido o scroll com `behavior: "instant"` na carga inicial);
  - troca de aba rola até a seção da aba, não para o topo da página.

## Pendências conhecidas

- O teste com duas contas Google ao mesmo tempo ainda pode ser repetido na
  interface; o filtro global já foi confirmado por uma requisição sem sessão,
  que deixou de receber o lead reservado.
- **Google Places não testado**: não há chave neste computador. O caminho de
  erro (chave inválida/sem faturamento) foi implementado, mas não executado.
- A instância pública está sem chave do Google. Para habilitar, configure
  `GOOGLE_MAPS_API_KEY` nas variáveis do Render e revise custo/abuso.
- O Render free pode dormir se o GitHub atrasar o ping; o link continua válido,
  mas a primeira visita pode ter cold start.
- OSM não tem nota/avaliações; a cobertura de telefone e site é irregular.
- Photon é um serviço público do Komoot: para uso intenso, hospede uma instância
  própria e revise a política de uso.
- Espelhos públicos do Overpass oscilam; `ovp.dresel.systems` está como primeiro
  da lista, com os demais como reserva. Para uso intenso, usar instância própria.
- Exportar/armazenar dados do Google exige revisão dos termos do Google e da LGPD.
- “Marcar como contatado” mantém um status avançado já escolhido e informa isso
  no toast; não é um bug, mas a mensagem pode ser refinada.
- A verificação visual em larguras móveis ainda pode ser repetida.

## Próximos passos

1. Repetir o teste de reserva com duas contas Google reais na interface: chamar
   na conta A, confirmar que o lead some na conta B e que só a conta A o vê em
   Procurados.
2. Testar com uma chave real do Google Places (incluindo erro de cota/chave).
3. Revisar os termos do Google, a LGPD e as regras do WhatsApp antes de uso
   comercial.
4. Avaliar paginação/limite maior no Overpass e um servidor próprio.
5. Testar novamente em navegador após mudanças de UI e conferir responsividade.
6. Opcional: configurar um domínio próprio no Render.
