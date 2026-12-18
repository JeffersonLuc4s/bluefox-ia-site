// Menu do celular e o link da seção atual no cabeçalho.
const raiz = document.documentElement;
const botao = document.querySelector<HTMLButtonElement>("[data-menu]");
const menu = document.getElementById("menu-cel");
if (botao && menu) {
  const abrir = (sim: boolean) => {
    menu.classList.toggle("aberto", sim);
    sim ? menu.removeAttribute("inert") : menu.setAttribute("inert", "");
    raiz.classList.toggle("menu-aberto", sim);
    // o resto da página fica fora do Tab enquanto o menu cobre a tela
    document.querySelectorAll<HTMLElement>("main, footer, [data-barra], #raposa").forEach((el) => {
      if (sim) { if (!el.hasAttribute("inert")) { el.setAttribute("inert", ""); el.dataset.inertMenu = ""; } }
      else if ("inertMenu" in el.dataset) { el.removeAttribute("inert"); delete el.dataset.inertMenu; }
    });
    botao.setAttribute("aria-expanded", String(sim));
    botao.textContent = sim ? "Fechar" : "Menu";
    if (sim) menu.querySelector<HTMLElement>("a")?.focus();
  };
  botao.addEventListener("click", () => abrir(!menu.classList.contains("aberto")));
  menu.querySelectorAll("[data-fecha-menu]").forEach((a) => a.addEventListener("click", () => abrir(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("aberto")) { abrir(false); botao.focus(); } });
  matchMedia("(min-width: 64rem)").addEventListener("change", (m) => { if (m.matches) abrir(false); });
}

// seção atual (só na página inicial)
const links = [...document.querySelectorAll<HTMLAnchorElement>(".cabecalho a.nav-link[data-secao]")];
const secoes = links.map((a) => document.getElementById(a.dataset.secao!)).filter(Boolean) as HTMLElement[];
if (secoes.length) {
  const visiveis = new Map<string, boolean>();
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => visiveis.set(e.target.id, e.isIntersecting));
    const atual = secoes.find((s) => visiveis.get(s.id));
    links.forEach((a) => (a.dataset.secao === atual?.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  }, { rootMargin: "-45% 0px -50% 0px" });
  secoes.forEach((s) => io.observe(s));
}
