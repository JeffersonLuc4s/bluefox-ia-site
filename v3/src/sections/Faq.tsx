import { Accordion } from "@base-ui/react/accordion";
import { faq, waLink } from "../data";
import { IconPlus } from "../ui/icons";

export function Faq() {
  return (
    <section id="duvidas" className="section section-tint">
      <div className="wrap faq-wrap">
        <div className="faq-head">
          <p className="eyebrow">Dúvidas</p>
          <h2 className="h2">
            Perguntas <span className="serif">frequentes.</span>
          </h2>
          <p className="sub">Não achou a sua? Pergunte direto para a gente.</p>
          <a className="btn btn-soft" href={waLink("Olá! Vim pelo site da BlueFox IA e tenho uma dúvida.")} target="_blank" rel="noopener">
            Perguntar no WhatsApp
          </a>
        </div>
        <Accordion.Root className="faq" hiddenUntilFound>
          {faq.map((f) => (
            <Accordion.Item key={f.q} className="faq-item">
              <Accordion.Header className="faq-h">
                <Accordion.Trigger className="faq-q">
                  {f.q}
                  <span className="faq-ico"><IconPlus width={18} height={18} /></span>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Panel className="faq-a">
                <p>{f.a}</p>
              </Accordion.Panel>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </section>
  );
}
