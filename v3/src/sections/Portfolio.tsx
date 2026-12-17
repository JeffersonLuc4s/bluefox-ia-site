import { projects, waLink } from "../data";
import { IconArrow } from "../ui/icons";

// Portfólio: os trabalhos vêm da lista "projects" em data.ts.
// Com a lista vazia aparecem cartões "Em breve" (nada de cliente inventado).
export function Portfolio() {
  const filled = projects.length > 0;
  const placeholders = ["Site", "Sistema", "Site"];

  return (
    <section id="portfolio" className="section">
      <div className="wrap">
        <div className="sec-head row">
          <div>
            <p className="eyebrow">Portfólio</p>
            <h2 className="h2">
              Projetos que <span className="serif">já saíram do papel.</span>
            </h2>
          </div>
          <p className="sub">Passe o mouse (ou toque) em um projeto para ver a página inteira rolando.</p>
        </div>

        <div className="pf-grid">
          {filled
            ? projects.map((p) => (
                <a key={p.name} className="pf-card" href={p.url ?? "#"} target={p.url ? "_blank" : undefined} rel="noopener">
                  <div className="pf-shot">
                    <div className="pf-chrome"><i /><i /><i /></div>
                    <div className="pf-viewport"><img src={p.image} alt={`Página do projeto ${p.name}`} loading="lazy" /></div>
                  </div>
                  <div className="pf-info">
                    <div><h3>{p.name}</h3><small>{p.kind} · {p.tags.join(" · ")}</small></div>
                    <span className="pf-go"><IconArrow width={18} height={18} /></span>
                  </div>
                </a>
              ))
            : placeholders.map((k, i) => (
                <div key={i} className="pf-card is-soon" aria-label={`Projeto em breve (${k})`}>
                  <div className="pf-shot">
                    <div className="pf-chrome"><i /><i /><i /></div>
                    <div className="pf-viewport">
                      <div className="pf-fake" style={{ ["--hue" as string]: [218, 192, 232][i] }}>
                        <span className="pf-fake-hero" />
                        <span className="sk w60" />
                        <span className="sk w40" />
                        <div className="pf-fake-grid"><i /><i /><i /><i /></div>
                        <span className="sk w70" />
                        <span className="sk w50" />
                        <div className="pf-fake-grid"><i /><i /></div>
                      </div>
                    </div>
                  </div>
                  <div className="pf-info">
                    <div><h3>{k}</h3><small>Projeto real entra aqui</small></div>
                    <span className="pf-soon">Em breve</span>
                  </div>
                </div>
              ))}

          <a className="pf-card pf-cta" href={waLink("Olá! Vi o portfólio da BlueFox IA e quero o meu projeto.")} target="_blank" rel="noopener">
            <img src="img/fox-logo-512.webp" alt="" width="64" height="64" loading="lazy" />
            <h3>O próximo pode ser <span className="serif" style={{ whiteSpace: "nowrap" }}>o seu.</span></h3>
            <p>Conte a sua ideia e receba uma prévia antes de fechar.</p>
            <span className="btn btn-light btn-sm">Começar agora <IconArrow width={16} height={16} /></span>
          </a>
        </div>
      </div>
    </section>
  );
}
