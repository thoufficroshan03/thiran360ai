import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "../lib/gsap";
import { lenisRef, onReady, scrollState } from "../lib/store";
import { device } from "../lib/device";

// Smooth scrolling, driven by GSAP's ticker so ScrollTrigger and the 3D scene stay perfectly in sync.
export function useLenis() {
  useEffect(() => {
    if (device.reduced) return; // native scrolling for reduced-motion users

    const lenis = new Lenis({
      lerp: 0.11,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      syncTouch: false,
    });
    lenisRef.current = lenis;
    lenis.stop(); // locked while the preloader is showing
    const off = onReady(() => lenis.start());

    lenis.on("scroll", (e) => {
      scrollState.velocity = e.velocity;
      ScrollTrigger.update();
    });

    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      off();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);
}
