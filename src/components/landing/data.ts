export type ProductItem = {
  title: string;
  description: string;
  image: string;
};

export type TestimonialItem = {
  name: string;
  text: string;
  context: string;
};

export type FlavorGroup = {
  category: string;
  items: string[];
};

export type SlideLayout = {
  /** justify-content do wrapper flex-col — controla distribuição vertical dos elementos */
  justify?: "justify-start" | "justify-end" | "justify-center" | "justify-between" | "justify-around" | "justify-evenly";
  /** gap entre elementos no wrapper — substitui space-y padrão */
  gap?: string;
  /** cor do titulo (h1) para override por slide */
  titleToneClass?: "text-white" | "text-zinc-900";
  /** cor da descricao (p) para override por slide */
  descriptionToneClass?: "text-zinc-100" | "text-zinc-700";
  /** alinhamento de texto para título e descrição */
  textAlign?: "text-left" | "text-center" | "text-right";
  /** alinhamento vertical do bloco de conteúdo principal dentro da área flexível */
  contentJustify?: "justify-start" | "justify-center" | "justify-end";
  /** alinhamento horizontal da linha de CTAs */
  ctaAlign?: "justify-start" | "justify-center" | "justify-end";
  /** alinhamento horizontal da linha de indicadores (dots) */
  dotsAlign?: "justify-start" | "justify-center" | "justify-end";
};

type LandingSlideBase = {
  id: string;
  title: string;
  description: string;
  image: string;
  primaryHref: string;
  primaryLabel: string;
  secondaryHref: string;
  secondaryLabel: string;
  tone?: "dark" | "light";
  layout?: SlideLayout;
};

export type IntroSlide = LandingSlideBase & {
  kind: "intro";
  stats: Array<{ label: string; value: string }>;
};

export type ProductsSlide = LandingSlideBase & {
  kind: "products";
  items: ProductItem[];
};

export type CatalogSlide = LandingSlideBase & {
  kind: "catalog";
  groups: FlavorGroup[];
};

export type EventsSlide = LandingSlideBase & {
  kind: "events";
  items: string[];
};

export type TestimonialsSlide = LandingSlideBase & {
  kind: "testimonials";
  items: TestimonialItem[];
};

export type LandingSlide = IntroSlide | ProductsSlide | CatalogSlide | EventsSlide | TestimonialsSlide;

export const products: ProductItem[] = [
  {
    title: "Doces Gourmet",
    description: "Texturas e coberturas variadas para compor mesas com cor, sabor e identidade.",
    image: "/doces-gourmet.jpg",
  },
  {
    title: "Palha Italiana",
    description: "Uma versão autoral que amplia o mix de sabores e atende pedidos mais criativos.",
    image: "/Palha-italiana-de-oreo.webp",
  },
  {
    title: "Kits Personalizados",
    description: "Embalagens e combinações sob encomenda para presentear e valorizar a experiência.",
    image: "/cetos-palha-italiana.jpeg",
  },
];

export const events: string[] = [
  "Casamentos e mini weddings",
  "Aniversários infantis e adultos",
  "Eventos empresariais",
  "Batizados, chás e formaturas",
  "Kits para presentes e lembranças",
];

export const testimonials: TestimonialItem[] = [
  {
    name: "Amanda e João",
    text: "A mesa ficou linda e os doces acabaram cedo. Atendimento pontual e muito cuidadoso.",
    context: "Casamento",
  },
  {
    name: "Marina Santos",
    text: "Encomendei para aniversário infantil. Tudo veio impecável, saboroso e bem apresentado.",
    context: "Aniversário",
  },
  {
    name: "Equipe Nova Vaga",
    text: "Recepção da empresa com kit personalizado. Excelente impressão para clientes e parceiros.",
    context: "Corporativo",
  },
];

export const menuCatalog: FlavorGroup[] = [
  {
    category: "Doces Tradicionais",
    items: ["Brigadeiro", "Brigadeiro de morango", "Bem casado", "Beijinho de coco", "Surpresa de uva"],
  },
  {
    category: "Doces Gourmet",
    items: ["Ovomaltine", "Capuccino", "Amêndoas laminadas", "Romeu e Julieta", "Churros", "Limão", "Ninho com Nutella", "M&M's"],
  },
  {
    category: "Palhas Italianas",
    items: ["Oreo", "Branco", "Morango", "Chocolate"],
  },
];

export const landingSlides: LandingSlide[] = [
  {
    id: "intro",
    kind: "intro",
    title: "Prove com os olhos antes da primeira mordida!",
    description: "Doces artesanais com assinatura premium para transformar cada encomenda em uma experiencia memoravel.",
    image: "/doces-mesa.jpeg",
    primaryHref: "/shop",
    primaryLabel: "Entrar na loja",
    secondaryHref: "/?auth=1&callbackUrl=/shop",
    secondaryLabel: "Encomendar",
    tone: "dark",
    stats: [
      { value: "+120", label: "encomendas finalizadas" },
      { value: "24h", label: "resposta para briefing" },
      { value: "4.8/5", label: "avaliacao media" },
    ],
  },
  {
    id: "produtos",
    kind: "products",
    title: "Produtos em destaque",
    description: "Atendimento por encomenda, retirada ou entrega agendada com um menu enxuto e visual forte logo na primeira dobra.",
    image: "/photo.jpg",
    primaryHref: "/shop",
    primaryLabel: "Ver catalogo",
    secondaryHref: "/?auth=1&callbackUrl=/shop",
    secondaryLabel: "Pedir proposta",
    tone: "light",
    layout: {
      titleToneClass: "text-white",
      descriptionToneClass: "text-zinc-100",
    },
    items: products,
  },
  {
    id: "sabores",
    kind: "catalog",
    title: "Catalogo",
    description: "Sabores tradicionais, gourmet e palhas italianas organizados de forma clara para facilitar a escolha e acelerar o pedido.",
    image: "/doces-variadade-2.jpg",
    primaryHref: "/shop",
    primaryLabel: "Explorar sabores",
    secondaryHref: "/?auth=1&callbackUrl=/shop",
    secondaryLabel: "Montar encomenda",
    tone: "dark",
    groups: menuCatalog,
  },
  {
    id: "eventos",
    kind: "events",
    title: "Para cada tipo de evento",
    description: "Planeamos volume, combinamos sabores e alinhamos a apresentacao para que cada entrega chegue com consistencia e impacto.",
    image: "/beijinho.jpeg",
    primaryHref: "/shop",
    primaryLabel: "Reservar data",
    secondaryHref: "/?auth=1&callbackUrl=/shop",
    secondaryLabel: "Falar com a equipa",
    tone: "dark",
    items: events,
  },
  {
    id: "depoimentos",
    kind: "testimonials",
    title: "Quem ja encomendou",
    description: "Relatos reais sobre sabor, apresentacao e pontualidade para validar a experiencia antes mesmo do primeiro contacto.",
    image: "/kit-palha-1.jpeg",
    primaryHref: "/shop",
    primaryLabel: "Comecar pedido",
    secondaryHref: "/?auth=1&callbackUrl=/shop",
    secondaryLabel: "Entrar",
    tone: "dark",
    layout: {
      textAlign: "text-left",
    },
    items: testimonials,
  },
];
