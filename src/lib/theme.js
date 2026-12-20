import { useEffect } from "react";
import { ScrollTrigger } from "./gsap";

// Soft modern pastel palettes per [data-scene] section (hero, services, products, about, contact).
// Applied instantaneously as CSS class/vars with hardware-composited transitions to avoid per-frame JS root tween lag.
export const SCENES = [
  { bg: [232, 243, 255], a: [37, 99, 235], b: [13, 148, 136] },   // Hero: crisp sky-blue matching Earth & Thiran logo
  { bg: [224, 238, 255], a: [47, 91, 255], b: [14, 165, 233] },   // Services: cobalt / cyan
  { bg: [255, 232, 240], a: [224, 36, 110], b: [124, 58, 237] },  // Products: soft rose / violet
  { bg: [221, 245, 236], a: [0, 150, 106], b: [37, 99, 235] },    // About: fresh mint / blue
  { bg: [255, 243, 214], a: [234, 88, 12], b: [37, 99, 235] },    // Contact: warm sand / brand accent
];

// Card colours used across sections.
export const PALETTE = ["#F0502A", "#2563EB", "#E0246E", "#00966A", "#6D3AED", "#D97706"];

let activeIdx = -1;

function apply(i) {
  if (i === activeIdx || !SCENES[i]) return;
  activeIdx = i;
  const s = SCENES[i];
  const root = document.documentElement;
  root.style.setProperty("--bg-rgb", s.bg.join(" "));
  root.style.setProperty("--accent-rgb", s.a.join(" "));
  root.style.setProperty("--accent2-rgb", s.b.join(" "));
}

// One-shot trigger per section -> lets GPU/CSS smooth background transitions instead of JS per-frame root style thrashing.
export function useSceneTheme() {
  useEffect(() => {
    apply(0);
    const sts = [...document.querySelectorAll("[data-scene]")].map((el, i) =>
      ScrollTrigger.create({
        trigger: el,
        start: "top 55%",
        end: "bottom 55%",
        onToggle: (s) => s.isActive && apply(i),
      })
    );
    return () => {
      activeIdx = -1;
      sts.forEach((s) => s.kill());
    };
  }, []);
}
