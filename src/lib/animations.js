import { gsap } from "./gsap";

// Headings marked data-words slide up word-by-word when they enter the viewport.
export function revealHeadings(root) {
  root.querySelectorAll("[data-words]").forEach((h) => {
    gsap.from(h.querySelectorAll(".sw"), {
      yPercent: 115,
      duration: 1,
      stagger: 0.06,
      ease: "expo.out",
      scrollTrigger: { trigger: h, start: "top 88%", once: true },
    });
  });
}

// Staggered entrance for a group of cards.
export function revealCards(targets, trigger) {
  gsap.from(targets, {
    opacity: 0,
    y: 40,
    duration: 0.9,
    stagger: 0.08,
    ease: "power3.out",
    scrollTrigger: { trigger, start: "top 88%", once: true },
  });
}
