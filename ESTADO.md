# Estado do Metier Leads Tracker

Atualizado em 02/12/2026.

## Visão

App de prospecção: o usuário escolhe o serviço que vende, de 1 a 5 tipos de
negócio e qualquer cidade do mundo. O Metier Leads Tracker consulta dados reais,
lista negócios sem site e prepara a abordagem no WhatsApp. Não há dados fictícios,
cadastro ou login. A pasta e o repositório continuam com o nome antigo (`garimpa`)
para preservar o link público e o deploy.

## Concluído

- `data.js` contém apenas ofertas, categorias e status.
- Busca real via `GET /api/search`:
  - Google Places API (New) quando `GOOGLE_MAPS_API_KEY` existe;
  - OpenStreetMap (Nominatim + Overpass) sem chave, com vários espelhos e cache.
- Autocomplete de cidade:
  - `GET /api/cities?q=...` usa Photon (OpenStreetMap), com cache de 24 h;
  - consulta também a versão sem acento do termo;
  - filtra cidade, município, vila, distrito e localidade; prioriza nome exato e
    deduplica resultados;
  - dropdown com debounce de 350 ms, mínimo de 2 caracteres, cancelamento de
    requisições antigas, estado de carregamento e “nenhuma cidade”;
  - seleção por clique e teclado (↑, ↓, Enter, Escape), ARIA combobox/listbox,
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
- Drawer com rolagem interna e rodapé sempre visível.
- Páginas públicas **Política de Privacidade** (`privacidade.html`) e **Termos de
  Uso** (`termos.html`), atualizadas para o funcionamento sem conta.
- Layout responsivo, foco preso nos modais, Escape para fechar e atribuição
  “© OpenStreetMap contributors”.
- `README.md`, `.env.example`, `render.yaml` e `.gitignore`.
- Deploy público no Render com keepalive do GitHub Actions.

## Sem login (01/12/2026)

- Removidos do frontend: botão/modal de conta, aba **Procurados**, filtros de
  leads reservados e o SDK do Supabase.
- Removidos do backend: `GET /api/config`, `authConfigured` no `/api/health`, o
  filtro global de leads procurados e as variáveis `SUPABASE_URL` /
  `SUPABASE_ANON_KEY`.
- `app.js` voltou a abrir o WhatsApp direto, sem reserva ou intenção pendente;
  **Meus leads**, status, anotações, mensagem própria e CSV seguem locais.
- **Procurados** saiu dos textos, estilos e páginas legais.
- `.env` local e `SUPABASE.md` removidos; o novo login Google do site `metier/`
  usa configuração própria em `metier/auth.js`.

## Preto e branco + embed no metier (02/12/2026)

- Paleta trocada para preto e branco em `styles.css`, `termos.html`,
  `privacidade.html` e `favicon.svg`: sem verdes, âmbares ou azuis; os tons de
  status viraram cinzas.
- O site `metier/` ganhou um botão **leads** na coluna esquerda que abre o tracker
  num iframe sobre o site, sem trocar de página e sem novo login (o tracker não
  tem login). Em produção, o iframe usa `https://garimpa-prospeccao.onrender.com/`;
  na prévia local, `http://127.0.0.1:4174/`.
- Versões de cache: `styles.css` e `app.js` em `20261202-02`.
- O visual novo está publicado no Render desde 02/12/2026 (deploy manual do
  commit `20e24cd`, que inclui o `88d4afc`). A URL pública já serve o CSS preto e
  branco, sem a tela de login e sem a aba **Procurados**.

## Deploy público

- Repositório: https://github.com/nicolasarthurbernardi-ops/garimpa
- Link: https://garimpa-prospeccao.onrender.com
- Deploy ao vivo: commit `20e24cd` no branch `main`, publicado em 02/12/2026 às
  15:59 (GMT-3) via **Manual Deploy → Deploy latest commit**. O serviço continua
  com deploy automático configurado, mas o webhook do GitHub não disparou nos
  pushes anteriores; se isso repetir, usar o deploy manual.
- Versão no ar: `styles.css?v=20261202-02` e `app.js?v=20261202-02`.
- Web Service Python no Render (plano free), blueprint `garimpa`, deploy
  automático a cada push.
- `GARIMPA_PUBLIC=1`: esconde “Conectar Google Places” e bloqueia `POST /api/key`.
- Limites públicos: 30 buscas/min e 240 sugestões/min por IP.
- Keepalive: `.github/workflows/keepalive.yml` consulta `/api/health` a cada
  10 minutos; variável `GARIMPA_URL` configurada.

## Verificado

- `node --check app.js`, `node --check data.js` e `python -m py_compile server.py`.
- Busca real OSM em Lisboa e São Paulo (centenas de estabelecimentos).
- `/api/health` sem chave: `google:false`, `osm:true`, fonte `openstreetmap`.
- Link público: home 200, `/api/health` 200, `/api/cities` com resultados para
  São Paulo, `POST /api/key` 403 e nenhum erro no console.
- Busca pública em Miami: dezenas de negócios sem site, com WhatsApp e Instagram;
  prévia do WhatsApp, lead salvo e CSV conferidos.
- Keepalive do GitHub Actions executado com sucesso.
- Navegador local: título, marca e textos do Metier Leads Tracker conferidos;
  busca real em Miami; aba Minha mensagem, atalhos, prévia, salvamento
  automático e botão de salvar conferidos; mensagem própria persistiu após
  recarregar; mensagem gerada, “Outra versão” e cópia funcionando.
- Checagem visual em 390 px: cabeçalho, hero, console, cards e modais cabem na
  largura; `#meus-leads` posiciona a seção abaixo do cabeçalho.
- Após a remoção do login: `node --check` e `py_compile` passam.
- Navegador local sem login: busca real em São Paulo com 360 negócios sem site,
  24 com WhatsApp e 4 só no Instagram; prévia do WhatsApp abriu direto, sem
  modal de conta; lead salvo apareceu em **Meus leads** com contador e remoção;
  console sem erros.
- `GET /api/config` responde 404 e `/api/search` não devolve `claimedFiltered`.
- Cabeçalho e páginas em 320, 480 e 820 px sem overflow e sem nós de login ou
  Procurados no DOM.
- Produção após o redeploy (02/12/2026): home 200 com `styles.css?v=20261202-02`,
  sem “Entrar com Google” e sem **Procurados**; `--lime: #f2f2f2`, fundo
  `rgb(5, 5, 5)` e hero em cinza claro, confirmados no navegador.
- `/api/health` em produção: 200, `google:false`, `osm:true`, fonte
  `openstreetmap`. Busca real em Curitiba com `categories=padaria`: 200 e 202
  estabelecimentos retornados.

## Pendências conhecidas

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
- O deploy automático do Render não disparou nos pushes de 02/12/2026, mesmo
  com o repositório conectado. O redeploy manual resolveu; investigar o webhook
  se isso voltar a acontecer.

## Próximos passos

1. Reiniciar o servidor local e conferir no navegador: nenhum botão de login,
   WhatsApp abre direto, Meus leads e CSV funcionam, console sem erros.
2. Testar com uma chave real do Google Places (incluindo erro de cota/chave).
3. Revisar os termos do Google, a LGPD e as regras do WhatsApp antes de uso
   comercial.
4. Avaliar paginação/limite maior no Overpass e um servidor próprio.
5. Opcional: configurar um domínio próprio no Render.
