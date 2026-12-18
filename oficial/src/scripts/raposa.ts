// A raposa viva: olhar 360° (vídeo do anel recortado em WebGL), salto da abertura para o canto
// e volta. Uma raposa só, um canvas só. Anima só transform e opacity.
//
// O vídeo tem duas metades: em cima a cor, embaixo a máscara (branco = raposa).
// Cada quadro é uma posição da cabeça; o alvo do olhar escolhe o caminho no "mapa" de quadros.

type Ponto = { x: number; y: number };
type Pos = { x: number; y: number; s: number };
type Destino = "canto" | "casa";

const raiz = document.documentElement;
const fox = document.getElementById("raposa") as HTMLButtonElement | null;

if (fox) iniciar(fox);

function iniciar(fox: HTMLButtonElement) {
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cursorFino = matchMedia("(hover: hover) and (pointer: fine)");
  const grande = matchMedia("(min-width: 64rem)");
  const casa = document.querySelector<HTMLElement>("[data-raposa-casa]");
  const abertura = document.querySelector<HTMLElement>("[data-abertura]");
  const barra = document.querySelector<HTMLElement>("[data-barra]");
  const encaixe = document.querySelector<HTMLElement>("[data-encaixe]");
  const chamada = document.getElementById("chamada-final");
  const pose = fox.querySelector<HTMLImageElement>("img.pose")!;
  const canvas = fox.querySelector<HTMLCanvasElement>("canvas")!;
  const conexao = (navigator as any).connection;
  const economia = !!(conexao && (conexao.saveData || /(^|-)(2g|3g)$/.test(conexao.effectiveType || "")));

  // ---------- tamanho base e destinos ----------
  let W0 = 252, H0 = 400;
  function medirBase() {
    if (casa) { const r = casa.getBoundingClientRect(); if (r.height > 0) { W0 = r.width; H0 = r.height; } }
  }
  medirBase();
  function vw() { return raiz.clientWidth; }
  function vh() { return window.innerHeight; }
  function alvoCanto(): Pos {
    if (grande.matches) {
      const s = 112 / H0;
      return { s, x: vw() - 20 - W0 * s, y: vh() - 16 - H0 * s };
    }
    // celular e tablet: das orelhas ao peito, dentro do encaixe da barra (o resto fica abaixo da tela)
    const s = 100 / H0;
    const altBarra = barra ? barra.offsetHeight : 64;
    const e = encaixe ? encaixe.getBoundingClientRect() : { left: vw() - 80, width: 64 };
    return { s, x: e.left + e.width / 2 - (W0 * s) / 2, y: vh() - altBarra + 4 };
  }
  function alvoCasa(): Pos {
    const r = casa!.getBoundingClientRect();
    return { x: r.left, y: r.top, s: r.height / H0 };
  }

  // ---------- estado ----------
  let modo: "casa" | "voando" | "canto" = fox.classList.contains("na-abertura") ? "casa" : "canto";
  let cur: Pos = { x: 0, y: 0, s: 1 };
  let voo: { de: Pos; para: Destino; t0: number; dur: number; virarAte: number } | null = null;
  let fora = false; // a abertura (ou o topo da página) já saiu da tela?
  let escondidaChamada = false;
  let forcaFrenteAte = 0;
  let espelhoQuer = modo === "canto";
  let espelho = false;

  function aplicar() {
    fox.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0) scale(${cur.s})`;
  }
  function soltar() {
    // sai da vaga e vira position: fixed no mesmo lugar (nada pula)
    medirBase();
    const r = casa ? casa.getBoundingClientRect() : null;
    fox.classList.add("solta");
    fox.classList.remove("na-abertura");
    fox.style.width = W0 + "px";
    fox.style.height = H0 + "px";
    if (fox.parentElement !== document.body) document.body.appendChild(fox);
    if (r) cur = { x: r.left, y: r.top, s: r.height / H0 };
    aplicar();
  }
  function guardar() {
    // volta para dentro da vaga da abertura
    fox.classList.remove("solta", "voando", "no-canto");
    fox.classList.add("na-abertura");
    fox.style.transform = fox.style.width = fox.style.height = "";
    casa!.appendChild(fox);
    fox.tabIndex = -1;
    fox.setAttribute("aria-hidden", "true");
    modo = "casa";
  }
  function noCanto() {
    fox.classList.remove("voando");
    fox.classList.add("no-canto");
    fox.tabIndex = 0;
    fox.setAttribute("aria-hidden", "false");
    modo = "canto";
    visibilidade();
  }
  function visibilidade() {
    // no canto (computador) some perto da chamada final; no celular segue a barra
    let some = false;
    if (modo === "canto") {
      if (grande.matches) some = (!!casa && !fora) || escondidaChamada;
      else some = !fora;
    }
    fox.classList.toggle("some", some);
    // invisível também sai do Tab e do leitor de tela
    if (modo === "canto") { fox.tabIndex = some ? -1 : 0; fox.setAttribute("aria-hidden", String(some)); }
    if (some && document.activeElement === fox) fox.blur();
  }

  // ---------- salto ----------
  const bez = (x1: number, y1: number, x2: number, y2: number) => (t: number) => {
    // cubic-bezier: acha u com x(u) = t (Newton + bisseção) e devolve y(u)
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = (u: number) => ((ax * u + bx) * u + cx) * u, Y = (u: number) => ((ay * u + by) * u + cy) * u;
    let lo = 0, hi = 1, u = t;
    for (let i = 0; i < 8; i++) { const d = X(u) - t; if (Math.abs(d) < 1e-4) break; const dx = (3 * ax * u + 2 * bx) * u + cx; if (Math.abs(dx) < 1e-6) break; u -= d / dx; }
    if (u < 0 || u > 1 || Math.abs(X(u) - t) > 1e-3) { u = t; for (let i = 0; i < 20; i++) { if (X(u) < t) lo = u; else hi = u; u = (lo + hi) / 2; } }
    return Y(u);
  };
  const easeArcoX = bez(0.45, 0, 0.55, 1);
  const easeRaposa = bez(0.32, 0.72, 0, 1);
  const arco = (p: number) => 56 * (p < 0.4 ? Math.sin((p / 0.4) * Math.PI / 2) : Math.cos(((p - 0.4) / 0.6) * Math.PI / 2));

  function voar(para: Destino, agora = performance.now()) {
    if (para === "casa" && !casa) return;
    if (modo === "casa" && para === "casa") return;
    if (modo === "canto" && para === "canto" && !voo) return;
    if (modo === "casa") soltar();
    const ida = para === "canto";
    // gira a cabeça para o destino antes de pular (só quando não está no meio de outro voo)
    const virar = voo ? 0 : ida ? 160 : 120;
    voo = { de: { ...cur }, para, t0: agora + virar, dur: ida && grande.matches ? 560 : 480, virarAte: agora + virar };
    modo = "voando";
    fox.classList.remove("no-canto");
    fox.classList.add("voando");
    espelhoQuer = false; // durante o voo ela fica sem espelho; pousa e vira quando a cabeça estiver de frente
    if (document.activeElement === fox) fox.blur();
    fox.tabIndex = -1;
    visibilidade();
  }
  function passoVoo(agora: number) {
    if (!voo) return;
    if (agora < voo.t0) return; // ainda virando a cabeça
    const p = Math.min(1, (agora - voo.t0) / voo.dur);
    const dest = voo.para === "canto" ? alvoCanto() : alvoCasa();
    const ex = easeArcoX(p);
    cur = {
      x: voo.de.x + (dest.x - voo.de.x) * ex,
      y: voo.de.y + (dest.y - voo.de.y) * ex - arco(p),
      s: voo.de.s + (dest.s - voo.de.s) * easeRaposa(p),
    };
    aplicar();
    if (p >= 1) {
      const para = voo.para;
      voo = null;
      forcaFrenteAte = agora + 200;
      if (para === "canto") { espelhoQuer = true; noCanto(); }
      else { espelhoQuer = false; guardar(); }
    }
  }
  function colocar(para: Destino) {
    // sem animação (página aberta já rolada, ou movimento reduzido)
    voo = null;
    if (para === "casa") { if (modo !== "casa") guardar(); espelhoQuer = false; return; }
    if (modo === "casa") soltar();
    cur = alvoCanto(); aplicar();
    espelhoQuer = true;
    noCanto();
  }

  // ---------- gatilho: fim da abertura passa de 35% (ida) / 45% (volta) da tela ----------
  function checarGatilho(inicial = false) {
    if (!abertura) { fora = true; raiz.classList.add("barra-on"); barra?.removeAttribute("inert"); return; }
    const b = abertura.getBoundingClientRect().bottom, h = vh();
    if (!fora && b < h * 0.35) { fora = true; aoSair(inicial); }
    else if (fora && b > h * 0.45) { fora = false; aoVoltar(inicial); }
  }
  function aoSair(inicial: boolean) {
    raiz.classList.add("barra-on");
    barra?.removeAttribute("inert");
    if (casa && !reduz && !inicial) voar("canto");
    else if (modo !== "canto" || voo) colocar("canto");
    visibilidade();
  }
  function aoVoltar(inicial: boolean) {
    raiz.classList.remove("barra-on");
    barra?.setAttribute("inert", "");
    if (casa && !reduz) { if (inicial) colocar("casa"); else voar("casa"); }
    visibilidade();
  }

  // ---------- olhar ----------
  let tx = 0.9, ty = 0, sx = 0.9, sy = 0; // começa olhando para a direita (o trabalho da abertura)
  let cursor: Ponto | null = null, ultimoMov = -1e9;
  let travado: Element | null = null, travadoAte = 0;
  const projetosVisiveis = new Set<Element>();

  function retanguloFox() {
    if (fox.classList.contains("solta")) return { left: cur.x, top: cur.y, width: W0 * cur.s, height: H0 * cur.s };
    return fox.getBoundingClientRect();
  }
  function mirar(px: number, py: number) {
    const r = retanguloFox();
    const cx = r.left + r.width / 2, hy = r.top + r.height * 0.3; // altura da cabeça
    const dx = (px - cx) * (espelho ? -1 : 1), dy = hy - py;
    const salaX = Math.max(cx, vw() - cx), salaY = Math.max(hy, vh() - hy);
    tx = Math.max(-1, Math.min(1, dx / Math.max(120, salaX * 0.6)));
    ty = Math.max(-1, Math.min(1, dy / Math.max(120, salaY * 0.6)));
  }
  function centro(el: Element): Ponto { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function decidirOlhar(agora: number) {
    if (agora < forcaFrenteAte) { tx = 0; ty = 0; return; }
    if (voo && agora < voo.t0) { // vira a cabeça para onde vai pular
      const d = voo.para === "canto" ? alvoCanto() : alvoCasa();
      mirar(d.x + W0 * d.s / 2, d.y + H0 * d.s * 0.3); return;
    }
    if (voo) { tx = 0; ty = 0; return; }
    if (travado && agora < travadoAte) { const c = centro(travado); mirar(c.x, c.y); return; }
    if (cursor && cursorFino.matches && agora - ultimoMov < 3000) { mirar(cursor.x, cursor.y); return; }
    // parada: na abertura olha o trabalho; no canto olha o projeto que está à vista ou a pessoa
    if (modo === "casa") {
      const p = document.querySelector("[data-olhar-padrao]");
      if (p) { const c = centro(p); mirar(c.x, c.y); return; }
    } else if (!cursorFino.matches && projetosVisiveis.size) {
      const c = centro([...projetosVisiveis][0]); mirar(c.x, c.y); return;
    }
    tx = 0; ty = 0;
  }
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    cursor = { x: e.clientX, y: e.clientY }; ultimoMov = performance.now();
    const t = (e.target as Element).closest?.("[data-olhar]");
    if (t) { travado = t; travadoAte = ultimoMov + 3000; } else if (travado && !travado.matches(":focus-visible")) travado = null;
  }, { passive: true });
  raiz.addEventListener("mouseleave", () => { cursor = null; });
  document.addEventListener("focusin", (e) => {
    const t = (e.target as Element).closest?.("[data-olhar]");
    if (t) { travado = t; travadoAte = performance.now() + 3000; }
  });
  document.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    const t = (e.target as Element).closest?.("[data-olhar]");
    if (t) { travado = t; travadoAte = performance.now() + 3000; }
  }, { passive: true });
  const ioProj = new IntersectionObserver((es) => {
    for (const e of es) { if (e.intersectionRatio >= 0.6) projetosVisiveis.add(e.target); else projetosVisiveis.delete(e.target); }
  }, { threshold: [0, 0.6] });
  document.querySelectorAll("[data-olhar-projeto]").forEach((el) => ioProj.observe(el));

  if (chamada) {
    new IntersectionObserver(([e]) => { escondidaChamada = e.intersectionRatio >= 0.4; visibilidade(); }, { threshold: [0, 0.4] }).observe(chamada);
  }

  // ---------- movimento reduzido: sem olhar e sem salto ----------
  if (reduz) {
    if (modo === "casa") { // a da abertura fica parada (a imagem da vaga); a do canto aparece depois
      soltar(); fox.classList.add("aparece-devagar");
      pose.src = "/raposa/raposa-frente.webp";
      colocar("canto");
    } else { fox.style.width = W0 + "px"; fox.style.height = H0 + "px"; colocar("canto"); }
    espelho = true; fox.classList.add("espelho");
    checarGatilho(true);
    visibilidade();
    addEventListener("scroll", () => { checarGatilho(); visibilidade(); }, { passive: true });
    addEventListener("resize", () => { if (modo === "canto") { cur = alvoCanto(); aplicar(); } visibilidade(); });
    grande.addEventListener("change", () => { cur = alvoCanto(); aplicar(); visibilidade(); });
    return;
  }

  if (modo === "canto") {
    // nas páginas sem abertura ela já nasce solta: precisa do tamanho base (o soltar() não roda)
    fox.style.width = W0 + "px"; fox.style.height = H0 + "px";
    colocar("canto");
  }
  checarGatilho(true);
  if (!casa) visibilidade();
  let pedidoScroll = false;
  addEventListener("scroll", () => {
    if (pedidoScroll) return; pedidoScroll = true;
    requestAnimationFrame(() => { pedidoScroll = false; checarGatilho(); });
  }, { passive: true });
  addEventListener("resize", () => {
    if (modo === "canto") { cur = alvoCanto(); aplicar(); }
    checarGatilho();
  });
  grande.addEventListener("change", () => { if (modo === "canto") { cur = alvoCanto(); aplicar(); } visibilidade(); });

  // ---------- poses fixas (até o vídeo ficar pronto, ou sem vídeo) ----------
  const POSES = ["frente", "olha-baixo", "olha-direita", "olha-esquerda"];
  let poseAtual = pose.src.replace(/.*raposa-|\.webp.*/g, "");
  function escolherPose(x: number, y: number) {
    if (x > 0.3) return "olha-direita";
    if (x < -0.3) return "olha-esquerda";
    if (y < -0.3) return "olha-baixo";
    return "frente";
  }
  if (economia) POSES.forEach((p) => { const i = new Image(); i.src = `/raposa/raposa-${p}.webp`; });

  // ---------- motor do vídeo (WebGL) ----------
  const PER = 40, SEG = [38, 50, 36, 38, 48, 70, 44, 24], MID = 20, SIN = [36, 46, 23, 22, 35, 37, 37, 26], FPS = 24;
  let viva = false;
  type Slot = { v: HTMLVideoElement; i: number; tex: WebGLTexture; have: number; want: number; busy: boolean; at: number; goal: number };
  let gl: WebGLRenderingContext | null = null, slots: Slot[] = [], uW: WebGLUniformLocation | null = null;
  let perdido = false, sujo = true, desenhado = "";

  function prepararGL(): boolean {
    gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: false });
    if (!gl) return false;
    const VS = "attribute vec2 aP;varying vec2 vT;void main(){vT=(aP+1.0)*0.5;gl_Position=vec4(aP,0.0,1.0);}";
    const FS = "precision mediump float;varying vec2 vT;uniform sampler2D uA,uB;uniform float uW;" +
      "vec4 px(sampler2D t){vec3 c=texture2D(t,vec2(vT.x,max(0.5015,0.5+vT.y*0.5))).rgb;" +
      "float a=smoothstep(0.08,0.92,texture2D(t,vec2(vT.x,min(0.4985,vT.y*0.5))).g);return vec4(c*a,a);}" +
      "void main(){gl_FragColor=mix(px(uA),px(uB),uW);}";
    const g = gl;
    function sh(t: number, src: string) { const o = g.createShader(t)!; g.shaderSource(o, src); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error("shader"); return o; }
    try {
      const prog = g.createProgram()!; g.attachShader(prog, sh(g.VERTEX_SHADER, VS)); g.attachShader(prog, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(prog);
      if (!g.getProgramParameter(prog, g.LINK_STATUS)) throw new Error("link");
      g.useProgram(prog);
      const buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf);
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), g.STATIC_DRAW);
      const aP = g.getAttribLocation(prog, "aP"); g.enableVertexAttribArray(aP); g.vertexAttribPointer(aP, 2, g.FLOAT, false, 0, 0);
      g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, 1);
      g.uniform1i(g.getUniformLocation(prog, "uA"), 0); g.uniform1i(g.getUniformLocation(prog, "uB"), 1);
      uW = g.getUniformLocation(prog, "uW");
    } catch { gl = null; return false; }
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); perdido = true; viva = false; fox.classList.remove("viva"); });
    const videos = [0, 1].map(() => {
      const v = document.createElement("video");
      v.muted = true; v.playsInline = true; v.preload = "auto"; v.setAttribute("aria-hidden", "true"); v.tabIndex = -1;
      fox.appendChild(v); return v;
    });
    slots = videos.map((v, i) => {
      const t = g.createTexture()!; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
      return { v, i, tex: t, have: -1, want: -1, busy: false, at: 0, goal: -1 };
    });
    slots.forEach((s) => {
      s.v.addEventListener("seeked", () => { s.busy = false; subir(s); bombear(s); });
      s.v.addEventListener("loadeddata", () => { s.v.pause(); s.have = -1; s.busy = false; bombear(s); });
      s.v.addEventListener("error", () => { s.busy = false; });
    });
    new ResizeObserver(() => { sujo = true; }).observe(canvas);
    return true;
  }
  function subir(s: Slot) {
    if (!gl || perdido || s.v.readyState < 2) return;
    gl.activeTexture(gl.TEXTURE0 + s.i); gl.bindTexture(gl.TEXTURE_2D, s.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.v);
    s.have = s.goal; sujo = true;
  }
  const tempo = (f: number) => f / FPS + 0.5 / FPS;
  function bombear(s: Slot) {
    const v = s.v;
    if (s.busy || s.want < 0 || s.want === s.have || !(v.duration > 0)) return;
    const t = Math.min(tempo(s.want), v.duration - 0.5 / FPS);
    s.goal = s.want;
    if (Math.abs(v.currentTime - t) < 0.5 / FPS && v.readyState >= 2) { subir(s); return; }
    s.busy = true; s.at = performance.now(); v.currentTime = t;
  }
  function pedir(s: Slot, f: number) { s.want = f; bombear(s); }
  function desenhar(w: number) {
    if (!gl || perdido) return;
    const [a, b] = slots;
    if (a.have < 0 && b.have < 0) return;
    if (a.have < 0) w = 1; else if (b.have < 0) w = 0;
    const r = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const cw = Math.max(1, Math.round(r.width * dpr)), ch = Math.max(1, Math.round(r.height * dpr));
    const sig = `${a.have}|${b.have}|${w.toFixed(3)}|${cw}x${ch}`;
    if (!sujo && sig === desenhado) return;
    sujo = false; desenhado = sig;
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    gl.viewport(0, 0, cw, ch); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uW, w); gl.drawArrays(gl.TRIANGLES, 0, 6);
    if (!viva) { viva = true; fox.classList.add("viva"); }
  }

  // Mapa: ponto 0 = centro; 1+k = fim do raio k; 9+k = meio do raio k.
  // Trilhas: 0..7 centro→meio; 8..15 anel de fora; 16..23 meio→fim; 24..31 anel do meio.
  type Aresta = { a: number; b: number; len: number; k: number; t: "in" | "ring" | "out" | "mid"; first?: number };
  const STEP = Math.PI / 4, NN = 17, E: Aresta[] = [], ADJ: number[][] = [];
  for (let q = 0; q < NN; q++) ADJ.push([]);
  const raio = (k: number, j: number) => (j <= 0 ? 0 : k * PER + Math.min(PER, j));
  let base = 1 + 8 * PER;
  for (let q = 0; q < 8; q++) E.push({ a: 0, b: 9 + q, len: MID, k: q, t: "in" });
  for (let q = 0; q < 8; q++) { E.push({ a: 1 + q, b: 1 + ((q + 1) % 8), len: SEG[q] + 1, k: q, t: "ring", first: base }); base += SEG[q]; }
  for (let q = 0; q < 8; q++) E.push({ a: 9 + q, b: 1 + q, len: PER - MID, k: q, t: "out" });
  for (let q = 0; q < 8; q++) { E.push({ a: 9 + q, b: 9 + ((q + 1) % 8), len: SIN[q] + 1, k: q, t: "mid", first: base }); base += SIN[q]; }
  E.forEach((ed, i) => { ADJ[ed.a].push(i); ADJ[ed.b].push(i); });
  function quadro(e: number, i: number) {
    const ed = E[e], k = ed.k, k2 = (k + 1) % 8;
    if (ed.t === "in") return raio(k, Math.min(MID, i));
    if (ed.t === "out") return raio(k, MID + Math.max(0, Math.min(ed.len, i)));
    if (ed.t === "ring") return i <= 0 ? raio(k, PER) : i >= ed.len ? raio(k2, PER) : ed.first! + i - 1;
    return i <= 0 ? raio(k, MID) : i >= ed.len ? raio(k2, MID) : ed.first! + i - 1;
  }
  const wrap = (a: number) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  type Alvo = { e: number; x: number };
  function dists(t: Alvo) {
    const D: number[] = new Array(NN).fill(1e9), te = E[t.e];
    D[te.a] = t.x; D[te.b] = te.len - t.x;
    let ch = true;
    while (ch) { ch = false; for (const ed of E) {
      if (D[ed.a] + ed.len < D[ed.b] - 1e-6) { D[ed.b] = D[ed.a] + ed.len; ch = true; }
      if (D[ed.b] + ed.len < D[ed.a] - 1e-6) { D[ed.a] = D[ed.b] + ed.len; ch = true; } } }
    return D;
  }
  function custo(e: number, x: number, d: number, t: Alvo, D: number[]) {
    const ed = E[e]; let c = d < 0 ? x + D[ed.a] : ed.len - x + D[ed.b];
    if (t.e === e && (t.x - x) * d >= 0) c = Math.min(c, Math.abs(t.x - x));
    return c;
  }
  // na abertura começa olhando para a direita (fim do raio 0); no canto, de frente
  let pos: Alvo = modo === "casa" ? { e: 16, x: PER - MID } : { e: 0, x: 0 }, dir = 1, vel = 0, kT = 0;
  if (modo !== "casa") { tx = sx = 0; }
  function andar(budget: number, t: Alvo, D: number[]) {
    for (let n = 0; n < 24 && budget > 1e-4; n++) {
      const ed = E[pos.e];
      if (t.e === pos.e && (t.x - pos.x) * dir >= 0 && Math.abs(t.x - pos.x) <= custo(pos.e, pos.x, dir, t, D) + 1e-6) {
        pos.x += dir * Math.min(budget, Math.abs(t.x - pos.x)); return;
      }
      const ateFim = dir > 0 ? ed.len - pos.x : pos.x;
      if (budget < ateFim) { pos.x += dir * budget; return; }
      budget -= ateFim; const no = dir > 0 ? ed.b : ed.a;
      if (D[no] < 1e-6) { pos.x = dir > 0 ? ed.len : 0; return; }
      let best = -1, bc = 1e9;
      for (const i of ADJ[no]) {
        const o = E[i], from = o.a === no ? 0 : o.len, dd = o.a === no ? 1 : -1, c = custo(i, from, dd, t, D);
        if (c < bc - 1e-6) { bc = c; best = i; }
      }
      pos = { e: best, x: E[best].a === no ? 0 : E[best].len }; dir = E[best].a === no ? 1 : -1;
    }
  }
  function alvoMapa(): Alvo {
    const m = Math.hypot(sx, sy), ang = Math.atan2(sy, sx);
    const p = PER * Math.max(0, Math.min(1, (m - 0.06) / 0.42));
    if (p < 0.5) return { e: 0, x: 0 };
    const th = (((ang / STEP) % 8) + 8) % 8;
    const k = Math.floor(th) % 8, f = th - Math.floor(th);
    if (p >= PER - 0.5) { kT = Math.round(th) % 8; return { e: 8 + k, x: f * E[8 + k].len }; }
    if (p >= MID * 0.55 && p <= MID + (PER - MID) * 0.45) { kT = Math.round(th) % 8; return { e: 24 + k, x: f * E[24 + k].len }; }
    if (Math.abs(wrap(ang - kT * STEP)) > STEP * 0.5 + 0.2) kT = Math.round(th) % 8;
    return p < MID ? { e: kT, x: p } : { e: 16 + kT, x: p - MID };
  }
  function cabecaDeFrente() {
    if (!viva) return Math.hypot(sx, sy) < 0.2;
    return (pos.e < 8 && pos.x < 3) || (pos.e === 0 && pos.x === 0);
  }

  // ---------- laço ----------
  let antes = performance.now();
  function tick(agora: number) {
    passoVoo(agora);
    decidirOlhar(agora);
    const dt = Math.min(100, agora - antes); antes = agora;
    const k = 1 - Math.exp(-dt / 40);
    sx += (tx - sx) * k; sy += (ty - sy) * k;

    // espelho: só troca quando a cabeça está de frente (a troca não aparece)
    if (espelho !== espelhoQuer && cabecaDeFrente()) {
      espelho = espelhoQuer; fox.classList.toggle("espelho", espelho);
      sx = -sx; tx = -tx; // a mesma direção na tela
    }

    if (viva || (gl && slots.length)) {
      slots.forEach((s) => { if (s.busy && agora - s.at > (s.v.seeking ? 2500 : 500)) { s.busy = false; s.have = -1; bombear(s); } });
      const t = alvoMapa(), D = dists(t);
      let cf = custo(pos.e, pos.x, dir, t, D);
      const cb = custo(pos.e, pos.x, -dir, t, D);
      if (cb < cf - 6 || (cb < cf && vel < 8)) { dir = -dir; cf = cb; }
      const quer = Math.min(240, cf * 12);
      vel += (quer - vel) * (1 - Math.exp(-dt / 60));
      andar((vel * dt) / 1000, t, D);
      const i0 = Math.floor(pos.x + 1e-6);
      let fa = quadro(pos.e, i0), fb = quadro(pos.e, i0 + 1), mix = pos.x - i0;
      if (i0 >= E[pos.e].len) { fb = fa; mix = 0; }
      const [A, B] = slots;
      const tem = (s: Slot, f: number) => s.have === f || s.want === f;
      if (!(tem(A, fa) || tem(B, fb)) && (tem(A, fb) || tem(B, fa))) { const x = fa; fa = fb; fb = x; mix = 1 - mix; }
      if (mix < 0.01 || fa === fb) { pedir(A, fa); mix = 0; }
      else if (mix > 0.99) { pedir(B, fb); mix = 1; }
      else { pedir(A, fa); pedir(B, fb); }
      desenhar(mix);
    }
    if (!viva) {
      const p = escolherPose(sx, sy);
      if (p !== poseAtual) { poseAtual = p; pose.src = `/raposa/raposa-${p}.webp`; }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // ---------- carrega o vídeo depois que a página abriu ----------
  if (economia) return;
  function carregar() {
    if (!prepararGL()) return;
    const url = grande.matches ? "/raposa/raposa-anel-desktop.mp4" : "/raposa/raposa-anel-mobile.mp4";
    const usar = (src: string) => slots.forEach((s) => {
      s.v.src = src; s.v.load();
      const p = s.v.play(); if (p) p.then(() => s.v.pause(), () => {});
    });
    // baixa o vídeo inteiro: assim dá para pular para qualquer quadro
    fetch(url).then((r) => { if (!r.ok) throw 0; return r.blob(); }).then((b) => usar(URL.createObjectURL(b)), () => usar(url));
  }
  // só baixa o vídeo quando a pessoa interage (mexe o mouse, toca, rola ou usa o teclado):
  // quem só abre e sai não gasta dados, e o WebGL não pesa na abertura
  const ocioso = (window as any).requestIdleCallback || ((f: () => void) => setTimeout(f, 200));
  const gatilhos = ["pointermove", "pointerdown", "touchstart", "scroll", "keydown", "wheel"];
  let pediu = false;
  const iniciar = () => {
    if (pediu) return; pediu = true;
    gatilhos.forEach((g) => removeEventListener(g, iniciar));
    ocioso(carregar);
  };
  const armar = () => gatilhos.forEach((g) => addEventListener(g, iniciar, { passive: true }));
  if (document.readyState === "complete") armar(); else addEventListener("load", armar);
}
