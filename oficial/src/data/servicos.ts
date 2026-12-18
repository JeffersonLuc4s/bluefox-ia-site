import { wa } from "./site";

export type Servico = {
  slug: string;
  nome: string; // nome curto, para links e rodapé
  nomeDuvidas: string; // como aparece em "Dúvidas sobre ..."
  h1: string;
  titulo: string; // <title>
  descricao: string; // meta description
  frase: string; // a frase do problema
  intro: string;
  recebe: { t: string; d: string }[];
  relacionados: "projetos" | "demo" | "nenhum";
  duvidas: { p: string; r: string }[];
  whats: string;
};

export const servicos: Servico[] = [
  {
    slug: "sites",
    nome: "Sites",
    nomeDuvidas: "sites",
    h1: "Criação de sites em Fortaleza para negócios de todo o Brasil",
    titulo: "Criação de sites em Fortaleza | BlueFox IA",
    descricao:
      "Criação de sites em Fortaleza para negócios locais de todo o Brasil: rápidos no celular, escritos para quem procura o que você vende e com botão direto para o WhatsApp.",
    frase: "Ninguém me acha no Google.",
    intro:
      "Um site rápido, bonito no celular e escrito para quem procura o que você vende na sua cidade. Você vê uma prévia do design antes de fechar.",
    recebe: [
      { t: "Site feito do zero, com a cara do seu negócio", d: "Nada de modelo pronto: cores, textos e fotos são os do seu negócio." },
      { t: "Rápido e pensado primeiro para o celular", d: "É no celular que o seu cliente procura, então é por ele que a gente começa." },
      { t: "Textos escritos para quem procura o que você vende", d: "Com as palavras que o seu cliente usa na busca, para o Google entender do que se trata." },
      { t: "Botão direto para o seu WhatsApp", d: "Quem gostou chama você na hora, com a mensagem já escrita." },
      { t: "Prévia do design antes de fechar", d: "Você vê como vai ficar antes de decidir." },
      { t: "Domínio próprio, se quiser", d: "Um endereço como seunegocio.com.br. O registro tem custo anual à parte." },
    ],
    relacionados: "projetos",
    duvidas: [
      { p: "Quanto custa um site?", r: "Depende do tamanho e do que o site precisa fazer. [PREENCHER: faixa de preço ou \"a partir de R$ ...\"] O valor fica fechado na proposta, antes de começar." },
      { p: "Quanto tempo leva?", r: "[PREENCHER: prazo médio de um site]. O prazo fica escrito na proposta." },
      { p: "O site aparece no Google?", r: "Ele é feito para o Google entender o que você vende e onde. Ninguém pode garantir a posição na busca, e a gente não promete primeiro lugar." },
      { p: "Eu consigo mudar alguma coisa depois?", r: "[PREENCHER: como funcionam os ajustes depois da entrega]" },
    ],
    whats: wa("Olá! Vim pelo site da BlueFox IA e quero um site para o meu negócio."),
  },
  {
    slug: "agente-de-ia-whatsapp",
    nome: "Agentes de IA",
    nomeDuvidas: "agentes de IA",
    h1: "Agente de IA para WhatsApp",
    titulo: "Agente de IA para WhatsApp | BlueFox IA",
    descricao:
      "Agente de IA para WhatsApp que atende os seus clientes a qualquer hora, responde as dúvidas mais comuns com as informações do seu negócio e passa para você o que precisa de uma pessoa.",
    frase: "Demoro para responder cliente.",
    intro:
      "Um agente de IA atende no seu WhatsApp a qualquer hora, responde as dúvidas mais comuns e passa para você o que precisa de uma pessoa. Ele segue as regras que você define.",
    recebe: [
      { t: "Atendimento a qualquer hora", d: "O cliente que escreve às 23h recebe resposta às 23h." },
      { t: "Respostas com as informações do seu negócio", d: "Horários, serviços, endereço e o que mais você quiser que ele saiba." },
      { t: "Não inventa preço nem prazo", d: "O que ele não sabe, ele não chuta: passa para você." },
      { t: "Passa para você o que precisa de uma pessoa", d: "Pedidos especiais, reclamações e fechamentos chegam até você." },
      { t: "Você define as regras", d: "O que ele pode responder, como fala e quando chama você." },
    ],
    relacionados: "demo",
    duvidas: [
      { p: "Quanto custa um agente de IA?", r: "Depende do volume de conversas e do que ele precisa fazer. [PREENCHER: faixa de preço e se há custo mensal]" },
      { p: "Quanto tempo leva para ficar pronto?", r: "[PREENCHER: prazo médio de um agente]. O prazo fica escrito na proposta." },
      { p: "Ele funciona no meu número de WhatsApp?", r: "[PREENCHER: como funciona a ligação com o número do cliente]" },
      { p: "E se o cliente perguntar algo que ele não sabe?", r: "Ele não inventa. Avisa o cliente que vai passar para uma pessoa e passa a conversa para você." },
    ],
    whats: wa("Olá! Vim pelo site da BlueFox IA e quero um agente de IA para o meu WhatsApp."),
  },
  {
    slug: "automacoes",
    nome: "Automações",
    nomeDuvidas: "automações",
    h1: "Automações para o seu negócio parar de fazer tudo na mão",
    titulo: "Automações para pequenos negócios | BlueFox IA",
    descricao:
      "Automações para o seu negócio parar de copiar e colar: mensagem que vira pedido, lembretes e confirmações automáticos e planilhas que se preenchem sozinhas.",
    frase: "Faço tudo na mão.",
    intro: "Automação faz o trabalho repetido por você. Você para de copiar e colar e ganha tempo para o que só você faz.",
    recebe: [
      { t: "Mensagem que vira pedido sozinha", d: "O que chega pelo WhatsApp ou pelo site vai direto para o lugar certo." },
      { t: "Lembretes e confirmações automáticos", d: "O cliente recebe o aviso sem você precisar lembrar de mandar." },
      { t: "Planilhas que se preenchem sozinhas", d: "Os dados entram na planilha sem ninguém digitar de novo." },
      { t: "A gente mapeia as tarefas repetidas com você antes", d: "Primeiro entendemos o seu dia a dia, depois decidimos o que automatizar." },
    ],
    relacionados: "nenhum",
    duvidas: [
      { p: "Quanto custa uma automação?", r: "Depende de quantas tarefas e de quais programas você já usa. [PREENCHER: faixa de preço]" },
      { p: "Quanto tempo leva?", r: "[PREENCHER: prazo médio de uma automação]. O prazo fica escrito na proposta." },
      { p: "Preciso trocar os programas que já uso?", r: "[PREENCHER: com quais programas vocês trabalham]" },
    ],
    whats: wa("Olá! Vim pelo site da BlueFox IA e quero automatizar tarefas do meu negócio."),
  },
  {
    slug: "sistemas",
    nome: "Sistemas",
    nomeDuvidas: "sistemas",
    h1: "Sistemas sob medida para o seu negócio",
    titulo: "Sistemas sob medida | BlueFox IA",
    descricao:
      "Sistemas sob medida para quando a planilha não dá mais conta: pedidos, agenda, estoque e clientes num lugar só, no computador e no celular.",
    frase: "Minha planilha não dá mais conta.",
    intro:
      "Um sistema do jeito que o seu negócio funciona: pedidos, agenda, estoque e clientes num lugar só, no computador e no celular.",
    recebe: [
      { t: "Pedidos, agenda, estoque e clientes num lugar só", d: "Sem dez planilhas diferentes e sem informação perdida no caderno." },
      { t: "Funciona no computador e no celular", d: "Você consulta e atualiza de onde estiver." },
      { t: "Acesso com login para você e a sua equipe", d: "Cada pessoa entra com o próprio acesso." },
      { t: "Feito do jeito que o seu negócio já trabalha", d: "O sistema se adapta ao seu jeito, e não o contrário." },
    ],
    relacionados: "nenhum",
    duvidas: [
      { p: "Quanto custa um sistema?", r: "Depende do que ele precisa fazer. [PREENCHER: faixa de preço ou como é calculado]" },
      { p: "Quanto tempo leva?", r: "[PREENCHER: prazo médio de um sistema]. O prazo fica escrito na proposta." },
      { p: "Dá para começar pequeno?", r: "[PREENCHER: se vocês fazem por etapas]" },
    ],
    whats: wa("Olá! Vim pelo site da BlueFox IA e quero um sistema para o meu negócio."),
  },
  {
    slug: "trafego-pago",
    nome: "Tráfego pago",
    nomeDuvidas: "tráfego pago",
    h1: "Tráfego pago: anúncios no Instagram, Facebook e Google",
    titulo: "Tráfego pago no Instagram, Facebook e Google | BlueFox IA",
    descricao:
      "Anúncios no Instagram, no Facebook e no Google para quem está perto e procura o que você vende, com acompanhamento do que foi gasto e do que voltou. Sem promessa de resultado garantido.",
    frase: "Preciso de mais clientes.",
    intro:
      "Anúncios no Instagram, no Facebook e no Google para quem está perto e procura o que você vende. Você vê quanto gastou e o que voltou. Ninguém pode garantir resultado, e a gente não promete.",
    recebe: [
      { t: "Anúncios para quem está perto e procura o que você vende", d: "O dinheiro vai para quem tem chance de virar cliente." },
      { t: "Acompanhamento do que foi gasto e do que voltou", d: "Você vê os números em linguagem simples." },
      { t: "Ajustes ao longo do mês", d: "O que não funciona sai, o que funciona ganha mais espaço." },
      { t: "Sem promessa de resultado garantido", d: "Anúncio depende de muita coisa. A gente diz isso antes de começar." },
    ],
    relacionados: "nenhum",
    duvidas: [
      { p: "Quanto custa?", r: "Tem dois valores: o que vai para os anúncios e o do nosso trabalho. [PREENCHER: como é cobrado o gerenciamento]" },
      { p: "Quanto preciso investir em anúncios?", r: "[PREENCHER: orientação de valor mínimo, se houver]" },
      { p: "Vocês garantem resultado?", r: "Não. Ninguém pode garantir, e quem garante está prometendo o que não controla. A gente mostra tudo o que foi gasto e o que voltou." },
    ],
    whats: wa("Olá! Vim pelo site da BlueFox IA e quero anunciar no Instagram e no Google."),
  },
];
