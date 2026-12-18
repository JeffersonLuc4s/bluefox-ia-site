// SÓ PARA TESTE (modo dev): dados extremos do portfólio para ver o que quebra.
// Nunca entra no site publicado: só é usado dentro de `if (import.meta.env.DEV)`.
import type { Project } from "../data";

export type DataMode = "demo" | "worst" | "one" | "empty";

export const worstProjects: Project[] = [
  {
    name: "Clínica Odontológica Sorriso Perfeito & Estética Avançada Dra. Maria Aparecida",
    kind: "Site institucional com agendamento online",
    url: "https://www.clinicaodontologicasorrisoperfeitofortaleza.com.br/agendamento",
    image: "img/portfolio/esse-print-nao-existe.webp",
    tags: ["Agendamento", "WhatsApp", "SEO local", "Google Meu Negócio", "Instagram", "Tráfego pago"],
  },
  { name: "Jo", kind: "Site", image: "img/og-image.jpg", tags: [] },
  {
    name: "PadariaPãoQuentinhoDaVovóFortalezaDelivery",
    kind: "Cardápio digital",
    url: "https://padariapaoquentinho.com.br",
    image: "img/mascote-corpo.webp",
    tags: ["Delivery"],
  },
  { name: "Açaí do Zé 🍧", kind: "Sistema de pedidos e estoque", image: "img/fox-hero.webp", tags: ["Sistema", "Pedidos"] },
];

export const oneProject: Project[] = [worstProjects[3]];

export function devMode(): DataMode {
  if (typeof window === "undefined") return "demo";
  const m = new URLSearchParams(location.search).get("data");
  return m === "worst" || m === "one" || m === "empty" ? m : "demo";
}

export function devProjects(real: Project[]): Project[] {
  switch (devMode()) {
    case "worst": return worstProjects;
    case "one": return oneProject;
    case "empty": return [];
    default: return real;
  }
}
