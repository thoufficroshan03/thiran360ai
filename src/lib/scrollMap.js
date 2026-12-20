import { useEffect } from "react";
import { ScrollTrigger } from "./gsap";
import { scrollState } from "./store";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/**
 * Turns the page scroll into a single float for the 3D scene:
 * 0 = hero, 1 = services, 2 = products ... (one step per [data-scene] section).
 */
export function useScrollMap() {
  useEffect(() => {
    let tops = [];

    const measure = () => {
      tops = [...document.querySelectorAll("[data-scene]")].map(
        (el) => el.getBoundingClientRect().top + window.scrollY
      );
    };

    const update = () => {
      if (!tops.length) return;
      const max = ScrollTrigger.maxScroll(window) || 1;
      scrollState.progress = clamp(window.scrollY / max, 0, 1);

      // Each section boundary adds 0 -> 1 as it slides into view, so the scene holds still
      // inside a section and only travels while the next one arrives (continuous, no jumps).
      const bottom = window.scrollY + window.innerHeight;
      const zone = window.innerHeight * 0.65;
      let f = 0;
      for (let k = 1; k < tops.length; k++) f += clamp((bottom - tops[k]) / zone, 0, 1);
      scrollState.section = f;
    };

    const onRefresh = () => {
      measure();
      update();
    };

    const st = ScrollTrigger.create({ start: 0, end: "max", onUpdate: update });
    ScrollTrigger.addEventListener("refresh", onRefresh);
    onRefresh();

    return () => {
      st.kill();
      ScrollTrigger.removeEventListener("refresh", onRefresh);
    };
  }, []);
}
