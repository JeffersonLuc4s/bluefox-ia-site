import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { steps } from "../data";

// Linha do "como funciona" preenche conforme a rolagem; cada etapa acende quando a linha chega nela.
export function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 72%", "end 55%"] });
  const line = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 });
  const [active, setActive] = useState(-1);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const n = steps.length;
    let a = -1;
    for (let i = 0; i < n; i++) if (v >= i / (n - 1) - 0.02) a = i;
    setActive(a);
  });

  return (
    <section id="como-funciona" className="section section-tint">
      <div className="wrap proc">
        <div className="proc-head">
          <p className="eyebrow">Como funciona</p>
          <h2 className="h2">
            Do primeiro “oi” até o <span className="serif">projeto no ar.</span>
          </h2>
          <p className="sub">Tudo pelo WhatsApp, com uma prévia antes de fechar. Sem surpresa no meio do caminho.</p>
        </div>

        <div className="proc-list" ref={ref}>
          <div className="proc-rail" aria-hidden="true">
            <motion.div className="proc-fill" style={{ scaleY: line }} />
          </div>
          <ol className="proc-steps">
          {steps.map((s, i) => {
            const on = i <= active;
            return (
              <li key={s.title} className="proc-step" data-on={on ? "" : undefined}>
                <span className="proc-dot" aria-hidden="true">
                  <span className="proc-num">{String(i + 1).padStart(2, "0")}</span>
                  <svg viewBox="0 0 24 24" className="proc-check">
                    <motion.path
                      d="m6 12.5 4 4L18 8"
                      initial={false}
                      animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
                      transition={{ duration: on ? 0.35 : 0.15, ease: [0.23, 1, 0.32, 1], delay: on ? 0.08 : 0 }}
                    />
                  </svg>
                </span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            );
          })}
          </ol>
        </div>
      </div>
    </section>
  );
}
