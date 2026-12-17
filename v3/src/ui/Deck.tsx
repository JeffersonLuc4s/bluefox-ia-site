import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useMotionValue, useTransform, type PanInfo } from "motion/react";
import { IconArrow, IconBot, IconGlobe, IconLayout, IconTarget } from "./icons";
import { useCalm } from "./lib";

// Baralho de cartões no topo: arraste para o lado (ou use as setas) para ver o próximo.
// O cartão segue o dedo 1:1; ao soltar, a velocidade do gesto continua na animação de saída.

type Card = { id: string; tag: string; icon: ReactNode; body: ReactNode; note: string };

const CARDS: Card[] = [
  { id: "site", tag: "Site", icon: <IconGlobe width={15} height={15} />, body: <SiteMock />, note: "Exemplo ilustrativo" },
  { id: "sistema", tag: "Sistema", icon: <IconLayout width={15} height={15} />, body: <SystemMock />, note: "Exemplo ilustrativo" },
  { id: "ia", tag: "Agente de IA", icon: <IconBot width={15} height={15} />, body: <ChatMock />, note: "Exemplo de conversa" },
  { id: "trafego", tag: "Tráfego pago", icon: <IconTarget width={15} height={15} />, body: <AdMock />, note: "Exemplo ilustrativo" },
];

export function Deck({ active }: { active: boolean }) {
  const [order, setOrder] = useState(() => CARDS.map((_, i) => i));
  const flingTop = useRef<((dir: number, v: number) => void) | null>(null);
  const lastTouch = useRef(0);
  const calm = useCalm();

  const touch = () => (lastTouch.current = Date.now());
  const sendBack = useCallback(() => setOrder((o) => [...o.slice(1), o[0]]), []);
  const bringFront = () => setOrder((o) => [o[o.length - 1], ...o.slice(0, -1)]);

  // Avança sozinho a cada 5s, só quando ninguém mexeu nos últimos 6s e o topo está na tela.
  useEffect(() => {
    if (!active || calm) return;
    const id = window.setInterval(() => {
      if (document.hidden || Date.now() - lastTouch.current < 6000) return;
      flingTop.current?.(-1, 0);
    }, 5000);
    return () => clearInterval(id);
  }, [active, calm]);

  const current = CARDS[order[0]];

  return (
    <div
      className="deck"
      role="group"
      aria-roledescription="carrossel"
      aria-label="O que a BlueFox faz"
      tabIndex={0}
      onPointerDown={touch}
      onPointerEnter={touch}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { touch(); flingTop.current?.(-1, 0); }
        if (e.key === "ArrowLeft") { touch(); bringFront(); }
      }}
    >
      <div className="deck-stack">
        {order.map((cardIndex, pos) => (
          <DeckCard
            key={CARDS[cardIndex].id}
            card={CARDS[cardIndex]}
            pos={pos}
            onGone={sendBack}
            register={pos === 0 ? (fn) => (flingTop.current = fn) : undefined}
            onTouch={touch}
          />
        ))}
      </div>
      <div className="deck-bar">
        <button type="button" className="icon-btn" aria-label="Cartão anterior" onClick={() => { touch(); bringFront(); }}>
          <IconArrow width={18} height={18} style={{ transform: "scaleX(-1)" }} />
        </button>
        <div className="deck-dots" aria-live="polite">
          {CARDS.map((c) => (
            <span key={c.id} className="deck-dot" data-on={c.id === current.id ? "" : undefined} />
          ))}
          <span className="sr-only">{current.tag}</span>
        </div>
        <button type="button" className="icon-btn" aria-label="Próximo cartão" onClick={() => { touch(); flingTop.current?.(-1, 0); }}>
          <IconArrow width={18} height={18} />
        </button>
      </div>
    </div>
  );
}

function DeckCard({
  card,
  pos,
  onGone,
  register,
  onTouch,
}: {
  card: Card;
  pos: number;
  onGone: () => void;
  register?: (fn: (dir: number, v: number) => void) => void;
  onTouch: () => void;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-360, 360], [-9, 9]);
  const [leaving, setLeaving] = useState(false);
  const busy = useRef(false);
  const isTop = pos === 0;

  const fling = useCallback(
    async (dir: number, velocity: number) => {
      if (busy.current) return;
      busy.current = true;
      setLeaving(true);
      await animate(x, dir * 560, { type: "spring", bounce: 0, duration: 0.45, velocity });
      onGone();
      x.jump(0);
      setLeaving(false);
      busy.current = false;
    },
    [x, onGone],
  );

  useEffect(() => {
    if (register) register(fling);
  }, [register, fling]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const off = info.offset.x;
    const v = info.velocity.x;
    const fast = Math.abs(v) > 500 && Math.sign(v) === Math.sign(off) && Math.abs(off) > 16;
    if (Math.abs(off) > 90 || fast) {
      fling(Math.sign(off) || -1, v);
    } else {
      // volta para o lugar; um pouquinho de mola porque veio de um gesto
      animate(x, 0, { type: "spring", bounce: 0.2, duration: 0.45, velocity: v });
    }
  };

  const hidden = pos > 2;
  return (
    <motion.article
      className="deck-card"
      aria-hidden={!isTop}
      style={{ x, rotate, zIndex: 10 - pos, transformOrigin: "50% 100%" }}
      initial={false}
      animate={{
        y: pos * -18,
        scale: 1 - pos * 0.055,
        opacity: leaving || hidden ? 0 : 1,
      }}
      transition={{ type: "spring", bounce: 0, duration: 0.5, opacity: { duration: leaving ? 0.25 : 0.35 } }}
      drag={isTop && !leaving ? "x" : false}
      dragMomentum={false}
      onDragStart={onTouch}
      onDragEnd={onDragEnd}
      data-top={isTop ? "" : undefined}
    >
      <header className="deck-head">
        <span className="deck-tag">{card.icon}{card.tag}</span>
        <span className="deck-note">{card.note}</span>
      </header>
      <div className="deck-body">{card.body}</div>
    </motion.article>
  );
}

/* ---------- maquetes (HTML puro, sem números inventados) ---------- */

function SiteMock() {
  return (
    <div className="mk-browser">
      <div className="mk-chrome"><i /><i /><i /><span className="mk-url">seunegocio.com.br</span></div>
      <div className="mk-site">
        <div className="mk-site-nav"><span className="mk-logo" /><span className="sk w30" /><span className="sk w16" /><span className="sk w16" /></div>
        <div className="mk-site-hero">
          <b>Seu negócio aqui,<br />bonito no celular.</b>
          <span className="sk w70 light" />
          <span className="sk w50 light" />
          <span className="mk-wa">Chamar no WhatsApp</span>
        </div>
        <div className="mk-tiles"><i /><i /><i /></div>
      </div>
    </div>
  );
}

function SystemMock() {
  return (
    <div className="mk-app">
      <aside className="mk-side"><span className="mk-logo" /><i className="on" /><i /><i /><i /></aside>
      <div className="mk-main">
        <div className="mk-row-head"><b>Painel</b><span className="sk w20" /></div>
        <div className="mk-kpis">
          <div><small>Pedidos</small><span className="sk w60" /></div>
          <div><small>Agenda</small><span className="sk w40" /></div>
          <div><small>Clientes</small><span className="sk w50" /></div>
        </div>
        <div className="mk-bars" aria-hidden="true">
          {[38, 56, 44, 70, 60, 84, 72].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}
        </div>
        <div className="mk-list"><span className="sk w70" /><span className="pill-s ok">Pronto</span></div>
        <div className="mk-list"><span className="sk w50" /><span className="pill-s">Novo</span></div>
      </div>
    </div>
  );
}

function ChatMock() {
  return (
    <div className="mk-chat">
      <div className="mk-chat-head"><span className="mk-avatar"><IconBot width={16} height={16} /></span><div><b>Atendente IA</b><small>online agora</small></div></div>
      <div className="mk-msgs">
        <p className="in">Oi! Vocês abrem no sábado?</p>
        <p className="out">Abrimos sim! Quer que eu marque um horário para você?</p>
        <p className="in">Quero, de manhã.</p>
        <p className="out">Pronto, horário anotado. Te mando um lembrete na véspera.</p>
        <p className="typing" aria-label="digitando"><i /><i /><i /></p>
      </div>
    </div>
  );
}

function AdMock() {
  return (
    <div className="mk-ad">
      <div className="mk-post">
        <div className="mk-post-head"><span className="mk-logo" /><div><b>seunegocio</b><small>Patrocinado</small></div></div>
        <div className="mk-post-img"><span>Novidade da semana</span></div>
        <div className="mk-post-cta">Saiba mais <IconArrow width={14} height={14} /></div>
      </div>
      <div className="mk-reach">
        <small>Público certo</small>
        <svg viewBox="0 0 120 70" aria-hidden="true">
          <defs>
            <linearGradient id="reachFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#1E6BFF" stopOpacity=".28" />
              <stop offset="1" stopColor="#1E6BFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 62 C20 58 28 50 42 46 S66 40 78 28 S104 14 120 6 V70 H0Z" fill="url(#reachFill)" />
          <path d="M0 62 C20 58 28 50 42 46 S66 40 78 28 S104 14 120 6" fill="none" stroke="#1E6BFF" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
        <div className="mk-chips"><span>Instagram</span><span>Facebook</span><span>Google</span></div>
      </div>
    </div>
  );
}
