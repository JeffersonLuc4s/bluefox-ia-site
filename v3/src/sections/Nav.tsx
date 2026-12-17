import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { sections, waLink } from "../data";
import { usePalette } from "../ui/Palette";
import { IconMenu, IconSearch } from "../ui/icons";

const links = sections.filter((s) => s.id !== "monte");

export function Nav() {
  const { open } = usePalette();
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className="nav-wrap">
      <nav className="nav" data-scrolled={scrolled ? "" : undefined} aria-label="Principal">
        <a className="brand" href="#" aria-label="BlueFox IA, início">
          <img src="img/fox-logo-512.webp" alt="" width="34" height="34" />
          <span>BlueFox <em>IA</em></span>
        </a>

        <ul className="nav-links" onPointerLeave={() => setHovered(null)}>
          {links.map((l) => (
            <li key={l.id}>
              <a href={`#${l.id}`} onPointerEnter={() => setHovered(l.id)} onFocus={() => setHovered(l.id)} onBlur={() => setHovered(null)}>
                {hovered === l.id && (
                  <motion.span
                    layoutId="nav-hover"
                    className="nav-hover"
                    transition={{ type: "spring", duration: 0.3, bounce: 0 }}
                  />
                )}
                <span className="nav-label">{l.label}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="nav-actions">
          <button className="btn-ghost kbd-btn" type="button" onClick={() => open("pointer")} aria-label="Buscar no site (Ctrl+K)">
            <IconSearch width={17} height={17} />
            <span className="kbd-label">Buscar</span>
            <kbd>Ctrl K</kbd>
          </button>
          <a className="btn btn-dark btn-sm" href={waLink()} target="_blank" rel="noopener">
            Orçamento
          </a>
          <button className="btn-ghost menu-btn" type="button" onClick={() => open("pointer")} aria-label="Abrir menu">
            <IconMenu />
          </button>
        </div>
      </nav>
    </header>
  );
}
