import { gsap } from "../../lib/gsap";
import { onReady } from "../../lib/store";
import { useGsap } from "../../hooks/useGsap";

const Line = ({ text, cls }) => (
  <div className={`flex justify-center ${cls}`} aria-hidden="true">
    {text.split("").map((c, i) => (
      <span key={i} className="gl inline-block" style={{ transformOrigin: "50% 100%" }}>
        {c}
      </span>
    ))}
  </div>
);

// Giant 3D lettering that sits BEHIND the realistic 3D Earth.
export default function HeroBackdrop() {
  const scope = useGsap((_, el) => {
    const tl = gsap.timeline({ paused: true });
    tl.from(".gl", {
      yPercent: 110,
      opacity: 0,
      duration: 1.05,
      stagger: 0.055,
      ease: "expo.out",
      clearProps: "transform",
    });
    const off = onReady(() => tl.play());

    gsap.to(el.querySelector(".giant"), {
      yPercent: 24,
      scale: 1.1,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.35 },
    });
    return off;
  }, []);

  return (
    <div ref={scope} className="pointer-events-none absolute inset-x-0 top-0 z-0 h-svh overflow-hidden">
      <h1 className="sr-only">Thiran 360 AI — We build digital experiences</h1>
      <div
        className="giant will-change-transform absolute inset-x-0 top-[14svh] font-display text-[clamp(5.2rem,19vw,17rem)] leading-[0.86]"
      >
        <Line text="THIRAN" cls="extrude" />
        <Line text="360AI" cls="outline-text" />
      </div>
    </div>
  );
}
