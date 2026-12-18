// Textos do site em um só lugar. Regra: nada de preço, depoimento, número de clientes ou resultado inventado.

export const WA_NUMBER = "558596284102";
export const waLink = (msg = "Olá! Vim pelo site da BlueFox IA e quero saber mais.") =>
  `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;

export type ServiceId = "sites" | "sistemas" | "ia" | "trafego" | "social" | "automacoes";

export const services: {
  id: ServiceId;
  tab: string;
  title: string;
  text: string;
  bullets: string[];
}[] = [
  {
    id: "sites",
    tab: "Sites",
    title: "Criação de sites",
    text: "Sites modernos, rápidos e bonitos no celular, feitos para o seu negócio aparecer no Google e transformar visitas em clientes.",
    bullets: ["Prévia antes de fechar", "Botão para o WhatsApp", "Pronto para o Google", "Domínio próprio opcional"],
  },
  {
    id: "sistemas",
    tab: "Sistemas",
    title: "Sistemas completos",
    text: "Sistemas sob medida, do zero: painel de controle, agendamentos, pedidos, estoque, área do cliente com login e muito mais, do jeito que o seu negócio funciona.",
    bullets: ["Painel administrativo", "Acesso pelo celular", "Integração com WhatsApp", "Feito sob medida"],
  },
  {
    id: "ia",
    tab: "Agentes de IA",
    title: "Agentes de IA",
    text: "Um atendente com inteligência artificial que responde os seus clientes no WhatsApp a qualquer hora e encaminha pedidos.",
    bullets: ["Responde a qualquer hora", "Fala do jeito da sua marca", "Encaminha pedidos para você", "Passa para um humano quando precisa"],
  },
  {
    id: "trafego",
    tab: "Tráfego",
    title: "Gestão de tráfego",
    text: "Anúncios no Instagram, Facebook e Google mostrados para quem tem mais chance de comprar de você.",
    bullets: ["Instagram e Facebook", "Google", "Público certo para o seu negócio", "Acompanhamento das campanhas"],
  },
  {
    id: "social",
    tab: "Social media",
    title: "Social media",
    text: "Posts, carrosséis e conteúdos para o Instagram com a cara da sua marca, para você ser lembrado.",
    bullets: ["Posts e carrosséis", "Identidade da sua marca", "Calendário de conteúdo", "Textos e legendas"],
  },
  {
    id: "automacoes",
    tab: "Automações",
    title: "Automações com IA",
    text: "Tarefas repetitivas feitas no automático: respostas, organização de pedidos, lembretes e muito mais, para sobrar tempo para o que importa.",
    bullets: ["Mensagem chega", "IA entende o pedido", "Pedido anotado no sistema", "Você é avisado na hora"],
  },
];

export const systemsList = [
  "Painel para controlar tudo",
  "Agendamento online",
  "Pedidos e estoque",
  "Área do cliente com login",
  "Cadastro de clientes",
  "Integração com WhatsApp e pagamentos",
];

export const steps = [
  { title: "Conversa", text: "Você conta pelo WhatsApp como é o seu negócio e o que quer alcançar." },
  { title: "Proposta e prévia", text: "Mostramos uma proposta clara e uma prévia do design antes de começar." },
  { title: "Criação", text: "Construímos tudo com as suas informações, fotos e ajustes, e colocamos no ar." },
  { title: "Acompanhamento", text: "Seguimos junto: mudanças, novos recursos, posts, anúncios e melhorias." },
];

export const reasons = [
  { title: "Tudo num só lugar", text: "Site, sistema, IA, redes sociais e anúncios trabalhando juntos." },
  { title: "Linguagem simples", text: "Sem termos técnicos. Você entende o que está pagando." },
  { title: "Para qualquer tamanho", text: "Do pequeno comércio do bairro à empresa maior." },
  { title: "Atendimento online", text: "Atendemos negócios de todo o Brasil." },
];

export const faq = [
  { q: "Preciso ter um domínio (.com.br) para ter um site?", a: "Não. O seu site pode ir ao ar em um endereço gratuito. Se quiser um domínio próprio, como seunegocio.com.br, a gente cuida do registro para você (o domínio tem um custo anual à parte)." },
  { q: "Qual a diferença entre um site e um sistema?", a: "O site mostra o seu negócio para o mundo e traz clientes. O sistema é a ferramenta de trabalho por trás: controla pedidos, agenda, estoque e clientes. Dá para ter os dois conectados." },
  { q: "Quanto custa?", a: "Depende do serviço e do tamanho do projeto. Fale com a gente pelo WhatsApp e mandamos um orçamento sem compromisso." },
  { q: "Quanto tempo demora?", a: "Combinamos o prazo antes de começar, de acordo com o que o seu negócio precisa." },
  { q: "O site fica bom no celular?", a: "Sim. Tudo é feito pensando primeiro no celular, que é onde a maioria dos seus clientes vai abrir." },
  { q: "O que é um agente de IA?", a: "É um assistente virtual com inteligência artificial que conversa com os seus clientes, responde dúvidas e organiza pedidos, mesmo quando você não está disponível." },
  { q: "Vocês atendem fora de Fortaleza?", a: "Sim. Todo o atendimento é online, então atendemos negócios de qualquer lugar do Brasil." },
];

/**
 * PORTFÓLIO: para mostrar um trabalho, adicione um item aqui.
 * image: print da página inteira (comprido), salvo em site/img/portfolio/. Ele rola sozinho quando passa o mouse.
 * Enquanto a lista estiver vazia, aparecem cartões "Em breve".
 */
export type Project = { name: string; kind: string; url?: string; image: string; tags: string[] };
// 4burgers e The Barber Linares são projetos fictícios (o próprio site avisa): ficam como "Projeto conceito".
export const projects: Project[] = [
  { name: "Colégio Ipuense", kind: "Site institucional", url: "https://colegioipuense.com.br", image: "img/portfolio/colegio-ipuense.webp", tags: ["Escola", "Ipu-CE"] },
  { name: "The Barber Linares", kind: "Projeto conceito", url: "https://the-barber-linares.vercel.app", image: "img/portfolio/the-barber-linares.webp", tags: ["Barbearia", "Agenda pelo WhatsApp"] },
  { name: "4burgers", kind: "Projeto conceito", url: "https://4burgers.vercel.app", image: "img/portfolio/4burgers.webp", tags: ["Hamburgueria", "Pedido pelo WhatsApp"] },
];

export const sections = [
  { id: "servicos", label: "Serviços" },
  { id: "monte", label: "Monte seu projeto" },
  { id: "sistemas", label: "Sistemas" },
  { id: "portfolio", label: "Portfólio" },
  { id: "como-funciona", label: "Como funciona" },
  { id: "duvidas", label: "Dúvidas" },
];
