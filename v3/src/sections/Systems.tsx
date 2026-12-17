import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { systemsList, waLink } from "../data";
import { IconArrow, IconCheck } from "../ui/icons";
import { useCalm } from "../ui/lib";

const VIEWS = ["Painel", "Pedidos", "Agenda", "Clientes"] as const;
type View = (typeof VIEWS)[number];
const ease = [0.23, 1, 0.32, 1] as const;

export function Systems() {
  const [view, setView] = useState<View>("Painel");
  const [dir, setDir] = useState(1);
  const [touched, setTouched] = useState(false);
  const [switched, setSwitched] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const calm = useCalm();

  const go = (v: View) => {
    const d = VIEWS.indexOf(v) - VIEWS.indexOf(view);
    if (!d) return;
    setDir(Math.sign(d));
    setSwitched(true);
    setView(v);
  };

  // Passeio automático pelas telas até a pessoa clicar em alguma (aí para de vez).
  useEffect(() => {
    if (!inView || touched || calm) return;
    const id = window.setInterval(() => {
      setDir(1);
      setSwitched(true);
      setView((v) => VIEWS[(VIEWS.indexOf(v) + 1) % VIEWS.length]);
    }, 3600);
    return () => clearInterval(id);
  }, [inView, touched, calm]);

  return (
    <section id="sistemas" className="section dark">
      <div className="wrap sys">
        <div className="sys-copy">
          <p className="eyebrow on-dark">Novo · Sistemas completos</p>
          <h2 className="h2">
            O sistema do seu negócio, <span className="serif">feito do zero.</span>
          </h2>
          <p className="sub">
            Nada de planilha bagunçada ou caderno. A gente cria o sistema do jeito que o seu negócio funciona, e você usa no
            computador ou no celular.
          </p>
          <ul className="sys-list">
            {systemsList.map((s) => (
              <li key={s}><span><IconCheck width={15} height={15} /></span>{s}</li>
            ))}
          </ul>
          <a className="btn btn-light" href={waLink("Olá! Vim pelo site da BlueFox IA e quero um sistema para o meu negócio.")} target="_blank" rel="noopener">
            Quero um sistema <IconArrow width={17} height={17} />
          </a>
        </div>

        <div className="sys-demo" ref={ref}>
          <div className="app">
            <div className="app-chrome"><i /><i /><i /><span>painel.seunegocio.com.br</span></div>
            <div className="app-body">
              <nav className="app-side" aria-label="Telas da demonstração">
                <span className="app-logo"><img src="img/fox-logo-512.webp" alt="" width="26" height="26" loading="lazy" /></span>
                {VIEWS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    className="app-nav"
                    aria-current={view === v ? "page" : undefined}
                    onClick={() => {
                      setTouched(true);
                      go(v);
                    }}
                  >
                    {view === v && <motion.span layoutId="app-nav-bg" className="app-nav-bg" transition={{ type: "spring", bounce: 0, duration: 0.35 }} />}
                    <span className="app-nav-label">{v}</span>
                  </button>
                ))}
              </nav>
              <div className="app-view">
                <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                  <motion.div
                    key={view}
                    className="app-screen"
                    custom={dir}
                    variants={{
                      enter: (d: number) => ({ opacity: 0, y: d * 14, filter: "blur(2px)" }),
                      center: { opacity: 1, y: 0, filter: "blur(0px)" },
                      exit: (d: number) => ({ opacity: 0, y: d * -10, filter: "blur(2px)", transition: { duration: 0.16 } }),
                    }}
                    initial={switched ? "enter" : false}
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3, ease }}
                  >
                    <Screen view={view} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
          <p className="demo-note">Demonstração ilustrativa. Cada sistema é feito sob medida.</p>
        </div>
      </div>
    </section>
  );
}

function Screen({ view }: { view: View }) {
  if (view === "Painel")
    return (
      <>
        <div className="scr-head"><b>Bom dia!</b><span className="sk w30 dk" /></div>
        <div className="scr-kpis">
          {["Pedidos de hoje", "Horários marcados", "Clientes novos"].map((k) => (
            <div key={k}><small>{k}</small><span className="sk w50 dk tall" /></div>
          ))}
        </div>
        <div className="scr-chart" aria-hidden="true">
          {[34, 52, 46, 68, 58, 80, 72, 88, 64, 76, 90, 84].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}
        </div>
      </>
    );
  if (view === "Pedidos")
    return (
      <>
        <div className="scr-head"><b>Pedidos</b><span className="scr-btn">+ Novo pedido</span></div>
        {(["Novo", "Preparando", "Saiu para entrega", "Entregue"] as const).map((st, i) => (
          <div className="scr-row" key={st}>
            <span className="scr-ava">{String.fromCharCode(65 + i * 3)}</span>
            <span className="scr-lines"><span className="sk w60 dk" /><span className="sk w30 dk faint" /></span>
            <span className={`st st-${i}`}>{st}</span>
          </div>
        ))}
      </>
    );
  if (view === "Agenda")
    return (
      <>
        <div className="scr-head"><b>Agenda da semana</b><span className="sk w20 dk" /></div>
        <div className="scr-cal">
          {["Seg", "Ter", "Qua", "Qui", "Sex"].map((d, c) => (
            <div key={d} className="scr-day">
              <small>{d}</small>
              {[0, 1, 2, 3].map((r) => (
                <i key={r} className={(c + r) % 3 === 0 ? "busy" : (c * r) % 4 === 1 ? "busy alt" : ""} />
              ))}
            </div>
          ))}
        </div>
      </>
    );
  return (
    <>
      <div className="scr-head"><b>Clientes</b><span className="scr-search">Buscar cliente</span></div>
      {[0, 1, 2, 3].map((i) => (
        <div className="scr-row" key={i}>
          <span className="scr-ava" style={{ ["--h" as string]: 200 + i * 22 }}>{"MJRA"[i]}</span>
          <span className="scr-lines"><span className={`sk dk ${["w50", "w60", "w40", "w70"][i]}`} /><span className="sk w30 dk faint" /></span>
          <span className="scr-wa">WhatsApp</span>
        </div>
      ))}
    </>
  );
}
