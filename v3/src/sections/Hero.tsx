import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useSpring } from "motion/react";
import { TextMorph } from "torph/react";
import { waLink } from "../data";
import { Deck } from "../ui/Deck";
import { IconArrow, IconCheck, IconWhats } from "../ui/icons";
import { scrollToId, useCalm, useFinePointer } from "../ui/lib";

const WORDS = ["vender mais.", "atender 24 horas.", "crescer de verdade.", "sair na frente."];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const calm = useCalm();
  const fine = useFinePointer();
  const [i, setI] = useState(0);

  // Palavra que troca: a primeira troca vem depois de 2,5s, depois a cada 3,2s.
  // Para quando o topo sai da tela ou a aba fica escondida.
  useEffect(() => {
    if (!inView) return;
    let t: number;
    const tick = (delay: number) => {
      t = window.setTimeout(() => {
        if (!document.hidden) setI((n) => (n + 1) % WORDS.length);
        tick(3200);
      }, delay);
    };
    tick(2500);
    return () => clearTimeout(t);
  }, [inView]);

  // Luz suave que segue o mouse (decoração; com mola para não "grudar" no cursor).
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 120, damping: 24, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 120, damping: 24, mass: 0.6 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    mx.jump(r.width * 0.72);
    my.jump(r.height * 0.38);
  }, [mx, my]);

  return (
    <section
      id="inicio"
      className="hero"
      ref={ref}
      onPointerMove={(e) => {
        if (!fine || calm) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
      }}
    >
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-grid" />
        <motion.div className="hero-glow" style={{ x: sx, y: sy }} />
        <div className="hero-blob b1" />
        <div className="hero-blob b2" />
      </div>

      <div className="wrap hero-inner">
        <div className="hero-copy">
          <p className="pill e-deco">
            <span className="pill-dot" /> Sites · Sistemas · IA · Tráfego
          </p>
          <h1 className="hero-title e-lead">
            <span className="ln">Sites, sistemas e IA</span>{" "}
            <span className="ln">para o seu negócio</span>{" "}
            <TextMorph as="span" className="morph" duration={520} ease="cubic-bezier(0.23, 1, 0.32, 1)">
              {WORDS[i]}
            </TextMorph>
          </h1>
          <p className="hero-lead e-s1">
            A BlueFox IA cria o site, o sistema e o atendente com inteligência artificial do seu negócio, e ainda cuida
            do Instagram e dos anúncios. Tudo num só lugar, em linguagem simples.
          </p>
          <div className="hero-ctas e-s2">
            <a className="btn btn-primary btn-lg" href={waLink("Olá! Vim pelo site da BlueFox IA e quero tirar meu projeto do papel.")} target="_blank" rel="noopener">
              <IconWhats /> Quero o meu projeto
            </a>
            <a
              className="btn btn-soft btn-lg"
              href="#monte"
              onClick={(e) => {
                e.preventDefault();
                scrollToId("monte");
              }}
            >
              Monte seu projeto <IconArrow width={18} height={18} />
            </a>
          </div>
          <ul className="hero-checks e-s3">
            <li><IconCheck width={16} height={16} /> Prévia antes de fechar</li>
            <li><IconCheck width={16} height={16} /> Orçamento sem compromisso</li>
            <li><IconCheck width={16} height={16} /> Atendemos todo o Brasil</li>
          </ul>
        </div>

        <div className="hero-deck e-deck">
          <Deck active={inView} />
        </div>
      </div>
    </section>
  );
}
