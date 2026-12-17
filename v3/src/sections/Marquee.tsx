// Faixa que desliza devagar (decoração). Para quando o mouse passa e some com movimento reduzido.
const ITEMS = ["Criação de sites", "Sistemas sob medida", "Agentes de IA", "Gestão de tráfego", "Social media", "Automações com IA"];

export function Marquee() {
  const row = (hidden: boolean) => (
    <ul className="mq-row" aria-hidden={hidden || undefined}>
      {ITEMS.map((t) => (
        <li key={t}>
          <span>{t}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="currentColor" /></svg>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="mq" aria-label="Serviços da BlueFox IA">
      <div className="mq-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
