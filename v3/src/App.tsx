import { Toaster } from "sonner";
import { MotionConfig } from "motion/react";
import { lazy, Suspense } from "react";
import { Nav } from "./sections/Nav";
import { Hero } from "./sections/Hero";
import { Marquee } from "./sections/Marquee";
import { Services } from "./sections/Services";
import { Builder } from "./sections/Builder";
import { Systems } from "./sections/Systems";
import { Portfolio } from "./sections/Portfolio";
import { Process } from "./sections/Process";
import { Reach } from "./sections/Reach";
import { Faq } from "./sections/Faq";
import { FinalCta, Footer } from "./sections/Footer";
import { PaletteProvider } from "./ui/Palette";

// chave de dados de teste: só existe no modo dev
const DataToggle = import.meta.env.DEV ? lazy(() => import("./dev/DataToggle")) : null;

export function App() {
  return (
    // movimento reduzido no aparelho: Motion tira deslocamentos e mantém só opacidade
    <MotionConfig reducedMotion="user">
    <PaletteProvider>
      <a className="skip" href="#conteudo">Pular para o conteúdo</a>
      <Nav />
      <main id="conteudo">
        <Hero />
        <Marquee />
        <Services />
        <Builder />
        <Systems />
        <Portfolio />
        <Process />
        <Reach />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      {DataToggle && <Suspense fallback={null}><DataToggle /></Suspense>}
      <Toaster
        position="bottom-center"
        offset={24}
        mobileOffset={{ bottom: 96 }}
        toastOptions={{ className: "bf-toast" }}
      />
    </PaletteProvider>
    </MotionConfig>
  );
}
