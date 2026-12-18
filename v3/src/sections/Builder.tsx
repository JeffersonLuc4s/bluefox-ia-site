import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { toast } from "sonner";
import { waLink } from "../data";
import { IconCheck, IconCopy, IconPlus, IconWhats } from "../ui/icons";
import { copyText } from "../ui/lib";

// "Monte seu projeto": a pessoa escolhe o que precisa e a mensagem do WhatsApp já sai pronta.
const NEEDS = ["Site", "Sistema", "Agente de IA", "Tráfego pago", "Social media", "Automações"];
const BUSINESS = ["Comércio ou loja", "Serviços", "Saúde e beleza", "Alimentação", "Educação", "Outro"];
const WHEN = ["O quanto antes", "Nos próximos meses", "Só pesquisando"];

const ease = [0.23, 1, 0.32, 1] as const;

export function Builder() {
  const [needs, setNeeds] = useState<string[]>(["Site"]);
  const [biz, setBiz] = useState<string | null>(null);
  const [when, setWhen] = useState<string | null>(null);

  const message = useMemo(() => {
    const parts = [`Olá! Vim pelo site da BlueFox IA e quero um orçamento sem compromisso.`];
    if (needs.length) parts.push(`Preciso de: ${needs.join(", ")}.`);
    if (biz) parts.push(`Meu negócio: ${biz}.`);
    if (when) parts.push(`Para quando: ${when}.`);
    return parts.join(" ");
  }, [needs, biz, when]);

  const toggle = (n: string) => setNeeds((cur) => (cur.includes(n) ? cur.filter((x) => x !== n) : [...cur, n]));

  const send = () => {
    if (!needs.length) {
      toast("Escolha pelo menos um serviço", { description: "Pode marcar mais de um." });
      return;
    }
    window.open(waLink(message), "_blank", "noopener");
    toast.success("Abrindo o WhatsApp", { description: "Sua mensagem já vai pronta. É só enviar." });
  };

  const copy = async () => {
    const ok = await copyText(message);
    ok ? toast.success("Mensagem copiada") : toast.error("Não deu para copiar");
  };

  return (
    <section id="monte" className="section section-tint">
      <div className="wrap builder">
        <div className="builder-form">
          <p className="eyebrow">Monte seu projeto</p>
          <h2 className="h2">
            Em três toques, <span className="serif">a gente já entende.</span>
          </h2>
          <p className="sub">Marque o que você precisa. A mensagem para o WhatsApp vai sendo escrita sozinha ao lado.</p>

          <fieldset className="chips-group">
            <legend>O que você precisa? <small>pode marcar mais de um</small></legend>
            <div className="chips">
              {NEEDS.map((n) => {
                const on = needs.includes(n);
                return (
                  <button key={n} type="button" className="chip" aria-pressed={on} onClick={() => toggle(n)}>
                    <span className="chip-ico">{on ? <IconCheck width={14} height={14} /> : <IconPlus width={14} height={14} />}</span>
                    {n}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="chips-group">
            <legend>Qual é o seu negócio?</legend>
            <div className="chips" role="radiogroup" aria-label="Tipo de negócio">
              {BUSINESS.map((b) => (
                <button key={b} type="button" role="radio" className="chip" aria-checked={biz === b} onClick={() => setBiz(biz === b ? null : b)}>
                  {b}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="chips-group">
            <legend>Para quando?</legend>
            <div className="chips" role="radiogroup" aria-label="Para quando">
              {WHEN.map((w) => (
                <button key={w} type="button" role="radio" className="chip" aria-checked={when === w} onClick={() => setWhen(when === w ? null : w)}>
                  {w}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <aside className="summary" aria-label="Resumo do seu projeto">
          <div className="summary-head">
            <span>Seu projeto</span>
            <span className="summary-count">
              <NumberFlow value={needs.length} />
              <span className="summary-unit">{needs.length === 1 ? "serviço" : "serviços"}</span>
            </span>
          </div>

          <motion.ul className="summary-list" layout transition={{ duration: 0.25, ease }}>
            <AnimatePresence mode="popLayout" initial={false}>
              {needs.length === 0 && (
                <motion.li key="vazio" className="summary-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }}>
                  Nada marcado ainda
                </motion.li>
              )}
              {needs.map((n) => (
                <motion.li
                  key={n}
                  layout
                  initial={{ opacity: 0, scale: 0.95, filter: "blur(2px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.25, ease }}
                >
                  <IconCheck width={15} height={15} /> {n}
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>

          <div className="summary-msg">
            <small>Mensagem que vai para o WhatsApp</small>
            <p>{message}</p>
          </div>

          <div className="summary-actions">
            <button type="button" className="btn btn-wa" onClick={send}>
              <IconWhats /> Enviar pelo WhatsApp
            </button>
            <button type="button" className="btn btn-soft" onClick={copy}>
              <IconCopy width={17} height={17} /> Copiar
            </button>
          </div>
          <p className="summary-note">Orçamento sem compromisso. A gente responde pelo WhatsApp.</p>
        </aside>
      </div>
    </section>
  );
}
