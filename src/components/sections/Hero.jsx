import { ArrowRight, Sparkles } from "lucide-react";
import { gsap } from "../../lib/gsap";
import { onReady } from "../../lib/store";
import { useGsap } from "../../hooks/useGsap";
import { goTo } from "../../lib/nav";
import MagneticButton from "../ui/MagneticButton";

const DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

export default function Hero() {
  const scope = useGsap((_, el) => {
    const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
    tl.from(".hero-in", { opacity: 0, y: 30, duration: 1, stagger: 0.12 }, 0.5);
    const off = onReady(() => tl.play());

    // Compass needle + heading read-out follow the scroll.
    const deg = el.querySelector(".deg");
    const dir = el.querySelector(".dir");
    gsap.to(".needle", {
      rotation: 360,
      transformOrigin: "50% 50%",
      ease: "none",
      scrollTrigger: {
        trigger: el,
        start: "top top",
        end: "bottom top",
        scrub: true,
        onUpdate: (s) => {
          const d = Math.round(s.progress * 359);
          deg.textContent = `${d}°`;
          dir.textContent = DIRS[Math.round(d / 45) % 8];
        },
      },
    });

    gsap.to(".hero-content", {
      yPercent: -10,
      opacity: 0,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top top", end: "bottom 30%", scrub: true },
    });
    return off;
  }, []);

  return (
    <section id="home" data-scene ref={scope} className="relative min-h-svh">
      <div className="hero-content mx-auto flex min-h-svh max-w-7xl flex-col justify-end px-6 pb-14 pt-28">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-md">
            <div className="hero-in glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold text-accent">
              <Sparkles size={14} /> Global software powerhouse
            </div>
            <p className="hero-in mt-5 text-base leading-relaxed text-ink/75 sm:text-lg">
              We build digital experiences — web development, scalable web apps, AI &amp; automation and
              human-centered UI/UX design.
            </p>
            <div className="hero-in mt-7 flex flex-wrap gap-3">
              <MagneticButton href="#products" onClick={(e) => goTo(e, "#products")} className="btn-ink">
                Explore our work <ArrowRight size={17} />
              </MagneticButton>
              <MagneticButton
                href="#contact"
                onClick={(e) => goTo(e, "#contact")}
                className="glass gap-2 rounded-full px-6 py-3 text-sm font-semibold transition hover:bg-white"
              >
                Get in touch
              </MagneticButton>
            </div>
          </div>

          <div className="hero-in hidden items-center gap-4 sm:flex" aria-hidden="true">
            <div className="text-right">
              <div className="deg font-display text-5xl text-ink">0°</div>
              <div className="dir text-xs font-semibold tracking-widest text-accent">N</div>
            </div>
            <svg viewBox="0 0 100 100" className="h-24 w-24 text-ink">
              <circle cx="50" cy="50" r="47" fill="rgba(255,255,255,.55)" stroke="currentColor" strokeWidth="1.2" />
              {Array.from({ length: 24 }).map((_, i) => (
                <line key={i} x1="50" y1="6" x2="50" y2={i % 6 ? 10 : 13} stroke="currentColor" strokeWidth="1"
                  transform={`rotate(${i * 15} 50 50)`} />
              ))}
              <g className="needle">
                <polygon points="50,14 56,50 44,50" fill="rgb(var(--accent-rgb))" />
                <polygon points="50,86 56,50 44,50" fill="currentColor" opacity=".8" />
              </g>
              <circle cx="50" cy="50" r="3.5" fill="#fff" stroke="currentColor" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
