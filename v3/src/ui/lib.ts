import { useEffect, useState, useSyncExternalStore } from "react";

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const t = document.createElement("textarea");
    t.value = text;
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.appendChild(t);
    t.select();
    const ok = document.execCommand("copy");
    t.remove();
    return ok;
  }
}

/** true depois que a pagina "acordou" no navegador (evita diferenca entre HTML pronto e React). */
export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}

function mq(query: string) {
  return (cb: () => void) => {
    const m = window.matchMedia(query);
    m.addEventListener("change", cb);
    return () => m.removeEventListener("change", cb);
  };
}
export function useMedia(query: string, server = false) {
  return useSyncExternalStore(mq(query), () => window.matchMedia(query).matches, () => server);
}
export const useFinePointer = () => useMedia("(hover: hover) and (pointer: fine)");
export const useCalm = () => useMedia("(prefers-reduced-motion: reduce)");
