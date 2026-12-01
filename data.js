/* Metier Leads Tracker — definições do produto. Nenhum dado de negócio é fictício:
   os resultados vêm da Google Places API ou do OpenStreetMap. */
const CATEGORIES = [
  { id: "salao", label: "Salão de beleza", singular: "salão de beleza", plural: "salões de beleza", value: "trabalhos, preços e agendamento" },
  { id: "barbearia", label: "Barbearia", singular: "barbearia", plural: "barbearias", value: "cortes, horários e agendamento" },
  { id: "petshop", label: "Pet shop", singular: "pet shop", plural: "pet shops", value: "serviços, banho e tosa e pedidos" },
  { id: "restaurante", label: "Restaurante", singular: "restaurante", plural: "restaurantes", value: "cardápio, fotos e reservas" },
  { id: "padaria", label: "Padaria", singular: "padaria", plural: "padarias", value: "produtos, encomendas e horários" },
  { id: "cafeteria", label: "Cafeteria", singular: "cafeteria", plural: "cafeterias", value: "o espaço, o menu e a localização" },
  { id: "academia", label: "Academia", singular: "academia", plural: "academias", value: "planos, modalidades e aulas" },
  { id: "odontologia", label: "Clínica odontológica", singular: "clínica odontológica", plural: "clínicas odontológicas", value: "tratamentos e agendamento" },
  { id: "estetica", label: "Clínica de estética", singular: "clínica de estética", plural: "clínicas de estética", value: "procedimentos, resultados e horários" },
  { id: "moda", label: "Loja de roupas", singular: "loja de roupas", plural: "lojas de roupas", value: "coleções, tamanhos e compra pelo WhatsApp" },
  { id: "oficina", label: "Oficina mecânica", singular: "oficina mecânica", plural: "oficinas mecânicas", value: "serviços, confiança e orçamento" },
  { id: "tattoo", label: "Estúdio de tatuagem", singular: "estúdio de tatuagem", plural: "estúdios de tatuagem", value: "portfólio, cuidados e agenda" },
];

const OFFERS = [
  { id: "site", label: "Site / landing page", short: "site" },
  { id: "social", label: "Redes sociais", short: "social media" },
  { id: "ads", label: "Tráfego pago", short: "tráfego pago" },
  { id: "sistema", label: "Sistema / agendamento", short: "sistema de agendamento" },
  { id: "identidade", label: "Identidade visual", short: "identidade visual" },
  { id: "manutencao", label: "Manutenção de site", short: "manutenção de site" },
];

const STATUSES = [
  { id: "novo", label: "Novo", tone: "neutral" },
  { id: "contatado", label: "Contatado", tone: "blue" },
  { id: "respondeu", label: "Respondeu", tone: "purple" },
  { id: "negociando", label: "Negociando", tone: "amber" },
  { id: "fechado", label: "Fechado", tone: "green" },
  { id: "sem-interesse", label: "Sem interesse", tone: "muted" },
];
