// SÓ PARA TESTE (modo dev): chave "Demo / Pior caso / Um / Vazio" no rodapé da tela.
import { devMode, type DataMode } from "./fixtures";

const modes: [DataMode, string][] = [["demo", "Demo"], ["worst", "Pior caso"], ["one", "Um"], ["empty", "Vazio"]];

export default function DataToggle() {
  const cur = devMode();
  return (
    <div style={{ position: "fixed", left: "50%", bottom: 12, transform: "translateX(-50%)", zIndex: 9999, display: "flex", gap: 2, padding: 3, borderRadius: 99, background: "#e5e7eb", font: "12px system-ui, sans-serif", boxShadow: "0 2px 8px rgba(0,0,0,.15)" }}>
      {modes.map(([m, label]) => (
        <a
          key={m}
          href={`?data=${m}#portfolio`}
          onClick={(e) => { e.preventDefault(); location.search = `?data=${m}`; }}
          style={{ padding: "5px 10px", borderRadius: 99, color: "#111", background: cur === m ? "#fff" : "transparent" }}
        >
          {label}
        </a>
      ))}
    </div>
  );
}
