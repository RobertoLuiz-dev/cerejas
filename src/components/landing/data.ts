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

export const products: ProductItem[] = [
  {
    title: "Doces Gourmet",
    description: "Texturas e coberturas variadas para compor mesas com cor, sabor e identidade.",
    image: "/doces-variadade-2.jpg",
  },
  {
    title: "Palha Italiana",
    description: "Uma versão autoral que amplia o mix de sabores e atende pedidos mais criativos.",
    image: "/Palha-italiana-de-oreo.webp",
  },
  {
    title: "Kits Personalizados",
    description: "Embalagens e combinações sob encomenda para presentear e valorizar a experiência.",
    image: "/kit-palha-1.jpeg",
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
