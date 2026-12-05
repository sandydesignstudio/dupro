import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import About from "@/components/sections/About";
import Achievements from "@/components/sections/Achievements";
import Enquiry from "@/components/sections/Enquiry";
import Footer from "@/components/sections/Footer";
import Hero from "@/components/sections/Hero";
import Interiors from "@/components/sections/Interiors";
import Process from "@/components/sections/Process";
import Projects from "@/components/sections/Projects";
import Services from "@/components/sections/Services";
import Transformation from "@/components/sections/Transformation";
import Cursor from "@/components/ui/Cursor";

export default function Home() {
  return (
    <SmoothScroll>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:text-ink">
        Skip to content
      </a>
      <Cursor />
      <Nav />
      <main id="main">
        <Hero />
        <Transformation />
        <Interiors />
        <About />
        <Services />
        <Projects />
        <Process />
        <Achievements />
        <Enquiry />
      </main>
      <Footer />
    </SmoothScroll>
  );
}
