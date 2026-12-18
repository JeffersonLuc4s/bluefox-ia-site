// Dados da empresa. Nada aqui pode ser inventado: o que falta fica [PREENCHER].

/** Enquanto o Jeff não aprovar o site, fica fora do Google (noindex). */
export const INDEXAR = false;

export const EMPRESA = {
  nome: "BlueFox IA",
  cidade: "Fortaleza",
  uf: "CE",
  whatsappNumero: "558596284102",
  whatsappVisivel: "(85) 9628-4102",
  instagram: "bluefoxia",
  instagramUrl: "https://www.instagram.com/bluefoxia/",
  cnpj: "", // [PREENCHER, se houver]
};

/** Link do WhatsApp com a mensagem pronta. */
export function wa(texto: string): string {
  return `https://wa.me/${EMPRESA.whatsappNumero}?text=${encodeURIComponent(texto)}`;
}

export const WA_ORCAMENTO = wa("Olá! Vim pelo site da BlueFox IA e quero um orçamento.");
export const WA_CONVERSA = wa("Olá! Vim pelo site da BlueFox IA.");
export const WA_DUVIDA = wa("Olá! Vim pelo site da BlueFox IA e tenho uma dúvida.");
export const WA_AGENTE = wa("Olá! Vim pelo site da BlueFox IA e quero um agente de IA para o meu WhatsApp.");

export const NAV = [
  { href: "/#trabalhos", id: "trabalhos", rotulo: "Trabalhos" },
  { href: "/#servicos", id: "servicos", rotulo: "Serviços" },
  { href: "/#como-trabalhamos", id: "como-trabalhamos", rotulo: "Como trabalhamos" },
  { href: "/#duvidas", id: "duvidas", rotulo: "Dúvidas" },
];
