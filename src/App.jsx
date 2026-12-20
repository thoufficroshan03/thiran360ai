import { lazy, Suspense, useEffect } from "react";
import { ScrollTrigger } from "./lib/gsap";
import { device } from "./lib/device";
import { onReady } from "./lib/store";
import { useScrollMap } from "./lib/scrollMap";
import { useLenis } from "./hooks/useLenis";
import { useSceneTheme } from "./lib/theme";
import HeroBackdrop from "./components/sections/HeroBackdrop";

import CanvasBoundary from "./canvas/CanvasBoundary";
import Preloader from "./components/ui/Preloader";
import Navbar from "./components/layout/Navbar";
import ScrollProgress from "./components/layout/ScrollProgress";
import Footer from "./components/layout/Footer";
import Hero from "./components/sections/Hero";
import Services from "./components/sections/Services";
import Products from "./components/sections/Products";
import About from "./components/sections/About";
import Partners from "./components/sections/Partners";
import Leadership from "./components/sections/Leadership";
import Contact from "./components/sections/Contact";
import RagChatbot from "./components/ui/RagChatbot";

// Three.js loads in the background after first paint; the page is usable before it arrives.
const Experience = lazy(() => import("./canvas/Experience"));

export default function App() {
  useLenis();
  useScrollMap();
  useSceneTheme();

  // Re-measure scroll positions once fonts are in and again when the preloader leaves.
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return onReady(() => ScrollTrigger.refresh());
  }, []);

  return (
    <div className="relative">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Preloader />

      {/* Zero-blur GPU-friendly radial glow background (replaces expensive blur-[130px] filter layers) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        style={{
          background:
            "radial-gradient(46rem 46rem at 26% -8%, rgb(var(--accent-rgb) / 0.16), transparent 68%), radial-gradient(40rem 40rem at 88% 58%, rgb(var(--accent2-rgb) / 0.14), transparent 68%)",
        }}
      />
      <div className="absolute inset-x-0 top-0 z-0">
        <HeroBackdrop />
      </div>

      {device.tier !== "static" && (
        <CanvasBoundary>
          <Suspense fallback={null}>
            <Experience />
          </Suspense>
        </CanvasBoundary>
      )}

      <ScrollProgress />
      <Navbar />

      <div className="relative z-10">
        <main id="main">
          <Hero />
          <Services />
          <Products />
          <About />
          <Partners />
          <Leadership />
          <Contact />
        </main>
        <Footer />
      </div>

      <RagChatbot />
    </div>
  );
}
