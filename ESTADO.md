# Estado do Garimpa

Atualizado em 01/12/2026.

## Visão

App local de prospecção: o usuário escolhe o serviço que vende, de 1 a 5 tipos
de negócio e qualquer cidade do mundo. A Garimpa consulta dados reais, lista
negócios sem site e prepara a abordagem no WhatsApp. Não há dados fictícios.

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
- Layout responsivo, foco preso nos modais, Escape para fechar e atribuição
  “© OpenStreetMap contributors”.
- `README.md`, `.env.example` e `.gitignore`.
- Deploy público no Render com keepalive do GitHub Actions.

## Deploy público

- Repositório: https://github.com/nicolasarthurbernardi-ops/garimpa
- Link: https://garimpa-prospeccao.onrender.com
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
- A verificação visual em larguras móveis ainda pode ser repetida.

## Próximos passos

1. Testar com uma chave real do Google Places (incluindo erro de cota/chave).
2. Revisar os termos do Google e a LGPD antes de qualquer uso comercial.
3. Avaliar paginação/limite maior no Overpass e um servidor próprio.
4. Testar novamente em navegador após mudanças de UI e conferir responsividade.
5. Opcional: configurar um domínio próprio no Render.
