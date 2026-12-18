import type { ImageMetadata } from "astro";
import colegioDesk from "../assets/portfolio/colegio-ipuense-desktop-topo.png";
import colegioTopo from "../assets/portfolio/colegio-ipuense-mobile-topo.png";
import colegioMeio from "../assets/portfolio/colegio-ipuense-mobile-meio.png";
import colegioForte from "../assets/portfolio/colegio-ipuense-mobile-forte.png";
import barberDesk from "../assets/portfolio/the-barber-linares-desktop-topo.png";
import barberTopo from "../assets/portfolio/the-barber-linares-mobile-topo.png";
import barberMeio from "../assets/portfolio/the-barber-linares-mobile-meio.png";
import barberForte from "../assets/portfolio/the-barber-linares-mobile-forte.png";
import burgersDesk from "../assets/portfolio/4burgers-desktop-topo.png";
import burgersTopo from "../assets/portfolio/4burgers-mobile-topo.png";
import burgersMeio from "../assets/portfolio/4burgers-mobile-meio.png";
import burgersForte from "../assets/portfolio/4burgers-mobile-forte.png";

export type Projeto = {
  slug: string;
  nome: string;
  url: string;
  endereco: string; // o que aparece na barra da moldura
  ramo: string;
  cidade: string;
  conceito: boolean;
  resumo: string;
  desafio: string;
  feito: string;
  nota?: string; // só em projeto conceito: o que é fictício
  desk: ImageMetadata;
  celular: { img: ImageMetadata; alt: string }[];
  altDesk: string;
};

// Fatos conferidos nos próprios sites em 18/12/2026 (ver PROJETOS.md).
export const projetos: Projeto[] = [
  {
    slug: "colegio-ipuense",
    nome: "Colégio Ipuense",
    url: "https://colegioipuense.com.br",
    endereco: "colegioipuense.com.br",
    ramo: "Escola",
    cidade: "Ipu, CE",
    conceito: false,
    resumo:
      "Site de uma escola de Ipu (CE) que existe desde 1952, com Educação Infantil, Ensino Fundamental e Médio. As famílias conhecem a escola pelo celular e chamam no WhatsApp para agendar uma visita.",
    desafio:
      "Uma escola fundada em 1952 precisava mostrar sua estrutura para as famílias que pesquisam escola pelo celular e facilitar o agendamento de visitas.",
    feito:
      "Site com a história da escola, os níveis de ensino, a galeria dos espaços, vídeos do dia a dia, tour virtual em 360° e o mapa de como chegar. O botão do WhatsApp leva direto para agendar uma visita.",
    desk: colegioDesk,
    altDesk: "Página inicial do site do Colégio Ipuense no computador, com a fachada da escola e os botões para agendar visita e falar no WhatsApp.",
    celular: [
      { img: colegioTopo, alt: "Abertura do site do Colégio Ipuense no celular." },
      { img: colegioMeio, alt: "Galeria dos espaços do Colégio Ipuense no celular." },
      { img: colegioForte, alt: "Níveis de ensino do Colégio Ipuense no celular." },
    ],
  },
  {
    slug: "the-barber-linares",
    nome: "The Barber Linares",
    url: "https://the-barber-linares.vercel.app",
    endereco: "the-barber-linares.vercel.app",
    ramo: "Barbearia",
    cidade: "Fortaleza",
    conceito: true,
    resumo:
      "Projeto conceito de uma barbearia de alto padrão em Fortaleza. Mostra como vender horário pelo celular, com a agenda da semana e o horário escolhido indo pronto para o WhatsApp.",
    desafio: "Mostrar como uma barbearia pode vender horário pelo celular, sem precisar de aplicativo.",
    feito:
      "Serviços com preço, agenda da semana com os horários livres (o horário escolhido vai pronto para o WhatsApp), galeria e equipe.",
    nota: "a barbearia, os nomes, o endereço, o telefone e as avaliações são fictícios, e as imagens foram geradas por IA",
    desk: barberDesk,
    altDesk: "Página inicial do site The Barber Linares no computador, com foto escura da barbearia e o botão de agendar pelo WhatsApp.",
    celular: [
      { img: barberTopo, alt: "Abertura do site The Barber Linares no celular." },
      { img: barberMeio, alt: "Lista de serviços com preço do site The Barber Linares no celular." },
      { img: barberForte, alt: "Agenda da semana com horários livres do site The Barber Linares no celular." },
    ],
  },
  {
    slug: "4burgers",
    nome: "4burgers",
    url: "https://4burgers.vercel.app",
    endereco: "4burgers.vercel.app",
    ramo: "Hamburgueria",
    cidade: "Fortaleza",
    conceito: true,
    resumo:
      "Projeto conceito de uma hamburgueria em Fortaleza. O hambúrguer se monta enquanto a página rola, e o pedido sai pronto para o WhatsApp.",
    desafio: "Dar fome antes de o cliente abrir o cardápio.",
    feito:
      "Um hambúrguer que se monta enquanto a página rola, cardápio, a opção de montar o lanche do seu jeito e uma sacola que fecha o pedido pelo WhatsApp.",
    nota: "a loja, os endereços, os preços e o telefone são fictícios",
    desk: burgersDesk,
    altDesk: "Página inicial do site 4burgers no computador, com o nome em letras grandes e o pão sobre uma mesa de madeira.",
    celular: [
      { img: burgersTopo, alt: "Abertura do site 4burgers no celular." },
      { img: burgersForte, alt: "O hambúrguer sendo montado enquanto a página rola, no site 4burgers no celular." },
      { img: burgersMeio, alt: "Cardápio do site 4burgers no celular." },
    ],
  },
];

export function metaProjeto(p: Projeto): string {
  return `${p.ramo} · ${p.cidade} · ${p.conceito ? "Projeto conceito" : "Cliente real"}`;
}
