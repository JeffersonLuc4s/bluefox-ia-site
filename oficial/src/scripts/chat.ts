// Chat genérico da raposa. Hoje sem IA: a pessoa escreve e o envio abre o WhatsApp com a mensagem pronta.
// Quando a IA for ligada, troque só o adaptador `enviar` (o contrato já está pronto).

import { EMPRESA } from "../data/site";
const NUMERO = EMPRESA.whatsappNumero;
const linkWhats = (texto: string) => `https://wa.me/${NUMERO}?text=${encodeURIComponent(`Olá! Vim pelo site da BlueFox IA.\n\n${texto}`)}`;

export type Resposta = { tipo: "resposta" | "whatsapp" | "erro"; texto: string; link?: string };
/** Adaptador. Hoje sempre devolve "whatsapp". */
export async function enviar(texto: string): Promise<Resposta> {
  return { tipo: "whatsapp", texto: "Prontinho! Abri o WhatsApp com a sua mensagem. É só tocar em enviar por lá.", link: linkWhats(texto) };
}

type Msg = { quem: "raposa" | "pessoa"; texto: string; link?: string; rotuloLink?: string };
const CHAVE = "bluefox-chat";

const raiz = document.documentElement;
const chat = document.getElementById("chat");
const fox = document.getElementById("raposa") as HTMLButtonElement | null;
if (chat && fox) montar(chat, fox);

function montar(chat: HTMLElement, fox: HTMLButtonElement) {
  const grande = matchMedia("(min-width: 64rem)");
  const reduz = matchMedia("(prefers-reduced-motion: reduce)");
  const msgs = chat.querySelector<HTMLElement>("[data-chat-msgs]")!;
  const form = chat.querySelector<HTMLFormElement>("[data-chat-form]")!;
  const campo = chat.querySelector<HTMLTextAreaElement>("#chat-campo")!;
  const erro = chat.querySelector<HTMLElement>("[data-chat-erro]")!;
  const conta = chat.querySelector<HTMLElement>("[data-chat-conta]")!;
  const fechar = chat.querySelector<HTMLButtonElement>("[data-chat-fechar]")!;
  const fundo = document.querySelector<HTMLElement>("[data-chat-fundo]");
  const cabeca = chat.querySelector<HTMLElement>("[data-chat-arrasto]")!;
  let aberto = false;

  // ---------- conversa guardada só neste navegador (sessionStorage) ----------
  let historico: Msg[] = [];
  try { historico = JSON.parse(sessionStorage.getItem(CHAVE) || "[]"); } catch { historico = []; }
  const guardar = () => { try { sessionStorage.setItem(CHAVE, JSON.stringify(historico.slice(-40))); } catch {} };
  function balao(m: Msg) {
    const p = document.createElement("p");
    p.className = m.quem === "raposa" ? "balao-raposa" : "balao-pessoa";
    p.textContent = m.texto;
    if (m.link) {
      p.append(document.createElement("br"));
      const a = document.createElement("a");
      a.href = m.link; a.target = "_blank"; a.rel = "noopener";
      a.textContent = m.rotuloLink || "Abrir o WhatsApp de novo";
      const sr = document.createElement("span"); sr.className = "sr-only"; sr.textContent = " (abre em nova aba)";
      a.append(sr); p.append(a);
    }
    msgs.append(p);
    msgs.scrollTop = msgs.scrollHeight;
  }
  historico.forEach(balao);
  function add(m: Msg) { historico.push(m); guardar(); balao(m); }

  // ---------- abrir e fechar ----------
  function abrir() {
    if (aberto) return;
    aberto = true;
    const modal = !grande.matches;
    chat.setAttribute("aria-modal", modal ? "true" : "false");
    chat.style.removeProperty("--arrasto");
    if (grande.matches && !reduz.matches) {
      chat.classList.add("abrindo");
      chat.dataset.aberto = "true";
      chat.getBoundingClientRect();
      chat.classList.remove("abrindo");
    } else chat.dataset.aberto = "true";
    raiz.classList.add("chat-aberto");
    fox.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => { campo.focus({ preventScroll: true }); msgs.scrollTop = msgs.scrollHeight; });
  }
  function fecharChat(devolverFoco = true) {
    if (!aberto) return;
    aberto = false;
    chat.dataset.aberto = "false";
    chat.classList.remove("arrastando");
    chat.style.removeProperty("--arrasto");
    raiz.classList.remove("chat-aberto");
    fox.setAttribute("aria-expanded", "false");
    if (devolverFoco && !fox.classList.contains("some")) fox.focus({ preventScroll: true });
  }
  fox.addEventListener("click", () => { if (fox.classList.contains("na-abertura")) return; aberto ? fecharChat() : abrir(); });
  fechar.addEventListener("click", () => fecharChat());
  fundo?.addEventListener("click", () => fecharChat());
  document.addEventListener("keydown", (e) => {
    if (!aberto) return;
    if (e.key === "Escape") { e.preventDefault(); fecharChat(); return; }
    if (e.key === "Tab" && !grande.matches) { // gaveta modal: o foco fica preso dentro
      const f = [...chat.querySelectorAll<HTMLElement>("button, textarea, a[href]")].filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const primeiro = f[0], ultimo = f[f.length - 1];
      if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
    }
  });
  grande.addEventListener("change", () => { if (aberto) chat.setAttribute("aria-modal", grande.matches ? "false" : "true"); });

  // ---------- arrastar a gaveta para baixo (celular) ----------
  let y0 = 0, t0 = 0, dy = 0, arrastando = false, ultimoY = 0, ultimoT = 0, vel = 0;
  cabeca.addEventListener("pointerdown", (e) => {
    if (grande.matches || (e.target as Element).closest("button")) return;
    arrastando = true; y0 = ultimoY = e.clientY; t0 = ultimoT = e.timeStamp; dy = 0; vel = 0;
    cabeca.setPointerCapture(e.pointerId);
    chat.classList.add("arrastando");
  });
  cabeca.addEventListener("pointermove", (e) => {
    if (!arrastando) return;
    dy = Math.max(0, e.clientY - y0);
    const dt = e.timeStamp - ultimoT; if (dt > 0) vel = (e.clientY - ultimoY) / dt;
    ultimoY = e.clientY; ultimoT = e.timeStamp;
    chat.style.setProperty("--arrasto", dy + "px");
  });
  const soltar = () => {
    if (!arrastando) return;
    arrastando = false;
    chat.classList.remove("arrastando");
    if (dy > chat.offsetHeight * 0.25 || (vel > 0.5 && dy > 10)) fecharChat();
    else chat.style.removeProperty("--arrasto");
  };
  cabeca.addEventListener("pointerup", soltar);
  cabeca.addEventListener("pointercancel", soltar);

  // ---------- campo ----------
  function atualizarConta() {
    const n = campo.value.length;
    conta.hidden = n < 800;
    conta.textContent = `${n}/1000`;
    if (n && erro.textContent) { erro.textContent = ""; campo.removeAttribute("aria-invalid"); }
  }
  campo.addEventListener("input", atualizarConta);
  campo.addEventListener("keydown", (e) => {
    // Enter envia no computador; Shift+Enter quebra a linha. No celular o Enter quebra a linha.
    if (e.key === "Enter" && !e.shiftKey && grande.matches && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const texto = campo.value.trim();
    if (!texto) {
      erro.textContent = "Escreva alguma coisa antes de enviar.";
      campo.setAttribute("aria-invalid", "true");
      campo.focus();
      return;
    }
    add({ quem: "pessoa", texto });
    // Abre o WhatsApp aqui mesmo, no clique (se esperar a resposta, o navegador bloqueia a nova aba).
    const link = linkWhats(texto);
    window.open(link, "_blank", "noopener");
    campo.value = ""; atualizarConta();
    enviar(texto).then((r) => {
      if (r.tipo === "erro") add({ quem: "raposa", texto: "Não consegui responder agora. Quer mandar direto no WhatsApp?", link, rotuloLink: "Mandar no WhatsApp" });
      else add({ quem: "raposa", texto: r.texto, link: r.link, rotuloLink: r.tipo === "whatsapp" ? "Abrir o WhatsApp de novo" : "Continuar no WhatsApp" });
    }, () => add({ quem: "raposa", texto: "Não consegui responder agora. Quer mandar direto no WhatsApp?", link, rotuloLink: "Mandar no WhatsApp" }));
  });
}
