import { useRef, useState } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { motion } from "motion/react";
import { services, waLink, type ServiceId } from "../data";
import { IconArrow, IconCheck, serviceIcon } from "../ui/icons";

export function Services() {
  const [tab, setTab] = useState<ServiceId>("sites");
  const switched = useRef(false);

  return (
    <section id="servicos" className="section">
      <div className="wrap">
        <div className="sec-head">
          <p className="eyebrow">Serviços</p>
          <h2 className="h2">
            Tudo o que o seu negócio precisa <span className="serif">para crescer online.</span>
          </h2>
          <p className="sub">Você escolhe um serviço ou monta um pacote completo. A gente cuida da parte técnica, você cuida do seu negócio.</p>
        </div>

        <Tabs.Root
          className="svc"
          value={tab}
          onValueChange={(v) => {
            switched.current = true;
            setTab(v as ServiceId);
          }}
        >
          <div className="svc-tabs-scroll">
            <Tabs.List className="svc-tabs" aria-label="Serviços">
              {services.map((s) => {
                const Icon = serviceIcon[s.id];
                return (
                  <Tabs.Tab key={s.id} value={s.id} className="svc-tab">
                    <Icon width={17} height={17} />
                    {s.tab}
                  </Tabs.Tab>
                );
              })}
              {/* cópia escura das abas, recortada (clip-path) na aba ativa: troca de cor sem emenda e sem animar largura */}
              <Tabs.Indicator className="svc-ind" renderBeforeHydration>
                <span className="svc-ind-clone" aria-hidden="true">
                  {services.map((s) => {
                    const Icon = serviceIcon[s.id];
                    return (
                      <span key={s.id} className="svc-tab svc-tab-clone">
                        <Icon width={17} height={17} />
                        {s.tab}
                      </span>
                    );
                  })}
                </span>
              </Tabs.Indicator>
            </Tabs.List>
          </div>

          {services.map((s) => {
            const Icon = serviceIcon[s.id];
            return (
              <Tabs.Panel key={s.id} value={s.id} className="svc-panel">
                <motion.div
                  className="svc-card"
                  initial={switched.current ? { opacity: 0, y: 8, filter: "blur(2px)" } : false}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.26, ease: [0.23, 1, 0.32, 1] }}
                >
                  <div className="svc-text">
                    <span className="svc-ico"><Icon width={22} height={22} /></span>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                    <ul className="ticks">
                      {s.bullets.map((b) => (
                        <li key={b}><IconCheck width={16} height={16} />{b}</li>
                      ))}
                    </ul>
                    <a className="btn btn-dark" href={waLink(`Olá! Vim pelo site da BlueFox IA e quero saber mais sobre ${s.title.toLowerCase()}.`)} target="_blank" rel="noopener">
                      Quero esse serviço <IconArrow width={17} height={17} />
                    </a>
                  </div>
                  <div className="svc-visual" aria-hidden="true">
                    <Visual id={s.id} />
                  </div>
                </motion.div>
              </Tabs.Panel>
            );
          })}
        </Tabs.Root>
      </div>
    </section>
  );
}

function Visual({ id }: { id: ServiceId }) {
  switch (id) {
    case "sites":
      return (
        <div className="v-devices">
          <div className="v-laptop"><div className="v-screen"><span className="v-hero" /><span className="sk w60" /><span className="sk w40" /><div className="v-row"><i /><i /><i /></div></div></div>
          <div className="v-phone"><div className="v-screen"><span className="v-hero" /><span className="sk w70" /><span className="sk w50" /><span className="v-wa" /></div></div>
        </div>
      );
    case "sistemas":
      return (
        <div className="v-dash">
          <div className="v-dash-top"><span className="sk w30" /><span className="v-avatar" /></div>
          <div className="v-dash-bars">{[40, 62, 48, 80, 66, 92, 74].map((h, i) => <i key={i} style={{ height: `${h}%`, animationDelay: `${i * 60}ms` }} />)}</div>
          <div className="v-dash-rows"><span /><span /><span /></div>
        </div>
      );
    case "ia":
      return (
        <div className="v-bubbles">
          <p className="in">Vocês abrem domingo?</p>
          <p className="out">Abrimos sim, das 9h às 13h!</p>
          <p className="in">Dá pra fazer um pedido?</p>
          <p className="out">Claro! Me diz o que você quer que eu já anoto.</p>
        </div>
      );
    case "trafego":
      return (
        <div className="v-target">
          <div className="v-rings"><i /><i /><i /><b /></div>
          <div className="v-tags"><span>Instagram</span><span>Facebook</span><span>Google</span></div>
        </div>
      );
    case "social":
      return (
        <div className="v-feed">{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ ["--i" as string]: i }} />)}</div>
      );
    case "automacoes":
      return (
        <ol className="v-flow">
          <li><b>Mensagem chega</b><small>WhatsApp ou site</small></li>
          <li><b>IA entende</b><small>o que o cliente quer</small></li>
          <li><b>Pedido anotado</b><small>no seu sistema</small></li>
          <li><b>Você é avisado</b><small>na hora</small></li>
        </ol>
      );
  }
}
