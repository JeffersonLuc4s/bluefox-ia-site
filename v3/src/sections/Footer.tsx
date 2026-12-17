import { sections, waLink } from "../data";
import { IconArrow, IconWhats } from "../ui/icons";

export function FinalCta() {
  return (
    <section className="section cta-sec">
      <div className="wrap">
        <div className="cta">
          <div className="cta-glow" aria-hidden="true" />
          <div className="cta-copy">
            <h2 className="h2">
              Bora tirar a sua ideia <span className="serif">do papel?</span>
            </h2>
            <p className="sub">Conte o que você precisa e receba um orçamento sem compromisso. Prévia antes de fechar.</p>
            <div className="cta-btns">
              <a className="btn btn-wa btn-lg" href={waLink()} target="_blank" rel="noopener">
                <IconWhats /> Chamar no WhatsApp
              </a>
              <a className="btn btn-ghost-light btn-lg" href="#monte">
                Montar meu projeto <IconArrow width={18} height={18} />
              </a>
            </div>
          </div>
          <img className="cta-fox" src="img/mascote-corpo.webp" alt="Mascote BlueFox IA, uma raposa azul sentada" width="488" height="893" loading="lazy" />
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-grid">
        <div className="foot-brand">
          <a className="brand on-dark" href="#">
            <img src="img/fox-logo-512.webp" alt="" width="34" height="34" loading="lazy" />
            <span>BlueFox <em>IA</em></span>
          </a>
          <p>Sites, sistemas e inteligência artificial para negócios pequenos e grandes.</p>
        </div>
        <nav aria-label="Rodapé">
          <b>Navegar</b>
          <ul>{sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>)}</ul>
        </nav>
        <div>
          <b>Contato</b>
          <ul>
            <li><a href={waLink()} target="_blank" rel="noopener">WhatsApp</a></li>
            <li>Fortaleza, CE</li>
            <li>Atendimento em todo o Brasil</li>
          </ul>
        </div>
      </div>
      <div className="wrap foot-bottom">
        <span>© {new Date().getFullYear()} BlueFox IA</span>
        <span>Feito com IA e café</span>
      </div>
      <div className="foot-word" aria-hidden="true">BlueFox</div>
    </footer>
  );
}
