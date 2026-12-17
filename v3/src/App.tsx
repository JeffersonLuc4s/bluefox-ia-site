import { Toaster } from "sonner";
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

export function App() {
  return (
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
      <Toaster
        position="bottom-center"
        offset={24}
        mobileOffset={{ bottom: 96 }}
        toastOptions={{ className: "bf-toast" }}
      />
    </PaletteProvider>
  );
}
