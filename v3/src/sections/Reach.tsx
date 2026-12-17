import { useEffect, useRef, useState } from "react";
import createGlobe from "cobe";
import NumberFlow from "@number-flow/react";
import { useInView } from "motion/react";
import { reasons } from "../data";
import { useHydrated } from "../ui/lib";

const FORTALEZA: [number, number] = [-3.7319, -38.5267];
const CITIES: { id: string; loc: [number, number] }[] = [
  { id: "sp", loc: [-23.55, -46.63] },
  { id: "rj", loc: [-22.91, -43.17] },
  { id: "bsb", loc: [-15.79, -47.88] },
  { id: "mao", loc: [-3.12, -60.02] },
  { id: "poa", loc: [-30.03, -51.23] },
  { id: "ssa", loc: [-12.97, -38.5] },
  { id: "bel", loc: [-1.46, -48.5] },
  { id: "cwb", loc: [-25.43, -49.27] },
];

// Gira o globo para mostrar o Brasil de frente.
const focus = (lat: number, lon: number) => ({ phi: Math.PI - ((lon * Math.PI) / 180 - Math.PI / 2), theta: (lat * Math.PI) / 180 });
const BR = focus(-11, -47);

export function Reach() {
  return (
    <section id="brasil" className="section">
      <div className="wrap">
        <div className="reach">
          <div className="reach-copy">
            <p className="eyebrow on-dark">Por que a BlueFox IA</p>
            <h2 className="h2">
              Esperta como uma raposa. <span className="serif grad">Rápida como a IA.</span>
            </h2>
            <p className="sub">
              Usamos inteligência artificial nos bastidores para entregar mais rápido, sem perder o atendimento próximo e
              humano. Daqui de Fortaleza para todo o Brasil.
            </p>
            <ul className="reach-list">
              {reasons.map((r) => (
                <li key={r.title}><b>{r.title}</b><span>{r.text}</span></li>
              ))}
            </ul>
            <Clock />
          </div>
          <Globe />
        </div>
      </div>
    </section>
  );
}

function Clock() {
  const hydrated = useHydrated();
  const [t, setT] = useState<{ h: number; m: number } | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Fortaleza", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const tick = () => {
      const parts = fmt.formatToParts(new Date());
      setT({ h: Number(parts.find((p) => p.type === "hour")?.value ?? 0), m: Number(parts.find((p) => p.type === "minute")?.value ?? 0) });
    };
    tick();
    const id = window.setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, []);
  return (
    <p className="clock">
      <span className="live-dot" aria-hidden="true" />
      Agora em Fortaleza
      <span className="clock-time" aria-live="off">
        {hydrated && t ? (
          <>
            <NumberFlow value={t.h} format={{ minimumIntegerDigits: 2 }} />
            <span className="clock-colon">:</span>
            <NumberFlow value={t.m} format={{ minimumIntegerDigits: 2 }} />
          </>
        ) : (
          "--:--"
        )}
      </span>
    </p>
  );
}

function Globe() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const inView = useInView(wrap, { margin: "200px" });
  const [ready, setReady] = useState(false);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ active: false, lastX: 0, lastT: 0, v: 0, offset: 0 });

  useEffect(() => {
    const c = canvas.current;
    if (!c || !inView) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let size = c.offsetWidth;
    let globe: ReturnType<typeof createGlobe>;
    try {
      globe = createGlobe(c, {
        devicePixelRatio: dpr,
        width: size * dpr,
        height: size * dpr,
        phi: BR.phi,
        theta: BR.theta,
        dark: 1,
        diffuse: 1.3,
        mapSamples: 16000,
        mapBrightness: 5.5,
        baseColor: [0.09, 0.2, 0.42],
        markerColor: [0.13, 0.83, 0.93],
        glowColor: [0.1, 0.35, 0.95],
        arcColor: [0.13, 0.83, 0.93],
        arcWidth: 0.6,
        arcHeight: 0.25,
        markerElevation: 0.02,
        markers: [{ location: FORTALEZA, size: 0.09, id: "fortaleza" }, ...CITIES.map((x) => ({ location: x.loc, size: 0.035 }))],
        arcs: CITIES.map((x) => ({ from: FORTALEZA, to: x.loc, progress: calm ? 1 : 0 })),
      });
    } catch {
      return; // sem WebGL: fica só o fundo
    }
    setReady(true);

    const start = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const d = drag.current;
      const t = (now - start) / 1000;
      if (!d.active) {
        // inércia depois de soltar
        d.offset += d.v;
        d.v *= 0.94;
        // volta devagar para o Brasil quando ninguém mexe
        if (Math.abs(d.v) < 0.0005) d.offset *= 0.985;
      }
      const sway = calm ? 0 : Math.sin(t * 0.35) * 0.18;
      const arcs = CITIES.map((x, i) => {
        const p = calm ? 1 : Math.min(1, Math.max(0, (t - 0.3 - i * 0.12) / 1.1));
        return { from: FORTALEZA, to: x.loc, progress: 1 - Math.pow(1 - p, 3) };
      });
      globe.update({ phi: BR.phi + sway + d.offset, arcs });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const ro = new ResizeObserver(() => {
      size = c.offsetWidth;
      globe.update({ width: size * dpr, height: size * dpr });
    });
    ro.observe(c);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      globe.destroy();
    };
  }, [inView]);

  return (
    <div className="globe-wrap" ref={wrap}>
      <canvas
        ref={canvas}
        className="globe"
        data-ready={ready ? "" : undefined}
        data-dragging={dragging ? "" : undefined}
        aria-label="Globo mostrando ligações de Fortaleza para outras capitais do Brasil. Arraste para girar."
        role="img"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current.active = true;
          drag.current.lastX = e.clientX;
          drag.current.lastT = performance.now();
          drag.current.v = 0;
          setDragging(true);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d.active) return;
          const now = performance.now();
          const dx = (e.clientX - d.lastX) / 220;
          d.offset += dx;
          d.v = dx / Math.max(1, (now - d.lastT) / 16.7);
          d.lastX = e.clientX;
          d.lastT = now;
        }}
        onPointerUp={() => {
          drag.current.active = false;
          setDragging(false);
        }}
        onPointerCancel={() => {
          drag.current.active = false;
          setDragging(false);
        }}
      />
      <span className="globe-label" aria-hidden="true">Fortaleza</span>
    </div>
  );
}
