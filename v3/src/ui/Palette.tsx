import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Command } from "cmdk";
import { toast } from "sonner";
import { sections, waLink } from "../data";
import { copyText, scrollToId } from "./lib";
import { IconArrow, IconLink, IconSearch, IconWhats, IconSpark } from "./icons";

type Source = "keyboard" | "pointer";
const Ctx = createContext<{ open: (s: Source) => void }>({ open: () => {} });
export const usePalette = () => useContext(Ctx);

// Paleta de comandos (Ctrl+K). Aberta pelo teclado ela aparece na hora, sem animação:
// quem usa atalho quer velocidade. Aberta pelo clique, entra com 200ms.
export function PaletteProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const [source, setSource] = useState<Source>("pointer");
  const [query, setQuery] = useState("");

  const open = useCallback((s: Source) => {
    setSource(s);
    setQuery("");
    setOpen(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => {
          if (!o) {
            setSource("keyboard");
            setQuery("");
          }
          return !o;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const run = (fn: () => void) => {
    setOpen(false);
    // espera o fechamento para rolar/abrir sem brigar com o foco do diálogo
    requestAnimationFrame(() => requestAnimationFrame(fn));
  };

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      <Dialog.Root open={isOpen} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="pal-backdrop" data-instant={source === "keyboard" ? "" : undefined} />
          <Dialog.Popup className="pal" data-instant={source === "keyboard" ? "" : undefined} aria-label="Buscar no site">
            <Dialog.Title className="sr-only">Buscar no site</Dialog.Title>
            <Command label="Buscar no site" loop>
              <div className="pal-input">
                <IconSearch />
                <Command.Input value={query} onValueChange={setQuery} placeholder="Para onde você quer ir?" />
                <kbd>Esc</kbd>
              </div>
              <Command.List className="pal-list">
                <Command.Empty className="pal-empty">Nada encontrado. Tente “site” ou “WhatsApp”.</Command.Empty>
                <Command.Group heading="Ações">
                  <Command.Item value="whatsapp falar orçamento contato" onSelect={() => run(() => window.open(waLink(), "_blank", "noopener"))}>
                    <IconWhats /> Falar no WhatsApp <span className="pal-hint">Orçamento sem compromisso</span>
                  </Command.Item>
                  <Command.Item value="monte seu projeto montar pedido" onSelect={() => run(() => scrollToId("monte"))}>
                    <IconSpark /> Montar meu projeto
                  </Command.Item>
                  <Command.Item
                    value="copiar link do site compartilhar"
                    onSelect={() =>
                      run(async () => {
                        const ok = await copyText(location.origin + location.pathname);
                        ok ? toast.success("Link copiado", { description: "Agora é só colar onde quiser." }) : toast.error("Não deu para copiar o link");
                      })
                    }
                  >
                    <IconLink /> Copiar link do site
                  </Command.Item>
                </Command.Group>
                <Command.Group heading="Navegar">
                  {[{ id: "inicio", label: "Início" }, ...sections].map((s) => (
                    <Command.Item key={s.id} value={`ir ${s.label}`} onSelect={() => run(() => (s.id === "inicio" ? window.scrollTo({ top: 0 }) : scrollToId(s.id)))}>
                      <IconArrow /> {s.label}
                    </Command.Item>
                  ))}
                </Command.Group>
              </Command.List>
              <div className="pal-foot">
                <span><kbd>↑</kbd><kbd>↓</kbd> navegar</span>
                <span><kbd>Enter</kbd> abrir</span>
              </div>
            </Command>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </Ctx.Provider>
  );
}
