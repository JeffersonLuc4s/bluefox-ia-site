// Demonstração: a conversa de exemplo toca uma vez quando o painel fica 40% visível.
const painel = document.querySelector<HTMLElement>("[data-demo]");
if (painel && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const lista = painel.querySelector<HTMLElement>(".demo-lista")!;
  const itens = [...lista.querySelectorAll<HTMLElement>(".demo-item")];
  const denovo = painel.querySelector<HTMLButtonElement>("[data-demo-denovo]")!;
  let timers: number[] = [];
  const esperar = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
  lista.dataset.estado = "espera";
  denovo.style.visibility = "hidden";
  function tocar() {
    timers.forEach(clearTimeout); timers = [];
    itens.forEach((i) => i.classList.remove("visto", "digitando-on"));
    lista.dataset.estado = "tocando";
    denovo.style.visibility = "hidden";
    let t = 200;
    itens.forEach((item) => {
      if (item.dataset.quem === "agente") {
        esperar(t, () => item.classList.add("digitando-on"));
        t += 600;
        esperar(t, () => { item.classList.remove("digitando-on"); item.classList.add("visto"); });
      } else {
        esperar(t, () => item.classList.add("visto"));
      }
      t += 400;
    });
    esperar(t, () => { lista.dataset.estado = "pronto"; denovo.style.visibility = "visible"; });
  }
  const io = new IntersectionObserver(([e]) => { if (e.intersectionRatio >= 0.4) { io.disconnect(); tocar(); } }, { threshold: [0, 0.4] });
  io.observe(painel);
  denovo.addEventListener("click", tocar);
}
