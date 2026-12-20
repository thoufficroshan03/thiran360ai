import { lenisRef } from "./store";

// Smooth-scroll to #id through Lenis (plain anchors fight with Lenis + pinned sections).
export function goTo(e, href) {
  const lenis = lenisRef.current;
  if (lenis) {
    e?.preventDefault();
    lenis.start();
    lenis.scrollTo(href, { offset: -16, duration: 1.6 });
  }
}
