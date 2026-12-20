import { gsap } from "../../lib/gsap";
import { useGsap } from "../../hooks/useGsap";
import { revealHeadings, revealCards } from "../../lib/animations";
import { PALETTE } from "../../lib/theme";
import { services } from "../../data/siteData";
import SplitWords from "../ui/SplitWords";
import TiltCard from "../ui/TiltCard";

export default function Services() {
  const scope = useGsap(({ desktop }, el) => {
    revealHeadings(el);

    // Phones/tablets: clean stacked grid. Desktop: pinned horizontal track sized so cards never clip vertically.
    if (!desktop) {
      revealCards(el.querySelectorAll(".svc-card"), el.querySelector(".svc-track"));
      return;
    }

    const pin = el.querySelector(".svc-pin");
    const track = el.querySelector(".svc-track");
    const bar = el.querySelector(".svc-progress");
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 48);

    gsap.set(pin, { overflow: "hidden" });
    gsap.to(track, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        trigger: pin,
        pin: true,
        start: "top top",
        end: () => `+=${distance()}`,
        scrub: 0.45,
        fastScrollEnd: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (s) => {
          if (bar) bar.style.transform = `scaleX(${s.progress})`;
        },
      },
    });

    gsap.to(".svc-num", {
      xPercent: -28,
      ease: "none",
      scrollTrigger: { trigger: pin, start: "top top", end: () => `+=${distance()}`, scrub: 0.6 },
    });
  }, []);

  return (
    <section id="services" data-scene ref={scope} className="relative">
      <div className="svc-pin flex flex-col justify-center overflow-x-auto py-16 lg:min-h-svh lg:py-14">
        <div className="mx-auto w-full max-w-7xl px-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">Our services</p>
          <h2 data-words className="mt-2 font-display text-4xl sm:text-6xl lg:text-6xl">
            <SplitWords text="Engineered for" accent="speed & scale" />
          </h2>
          <div className="mt-4 hidden h-1 w-full max-w-md rounded-full bg-ink/10 lg:block">
            <div className="svc-progress h-full origin-left scale-x-0 rounded-full bg-accent" />
          </div>
        </div>

        <div className="svc-track mx-auto mt-8 grid w-full max-w-7xl gap-6 px-6 md:grid-cols-2 lg:mx-0 lg:mt-8 lg:flex lg:w-max lg:max-w-none lg:pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] lg:pr-12">
          {services.map((s, i) => (
            <TiltCard
              key={s.id}
              style={{ background: PALETTE[i % PALETTE.length] }}
              className="svc-card group relative flex flex-col overflow-hidden rounded-3xl text-white shadow-xl lg:w-[22.5rem] lg:shrink-0"
            >
              {/* Service cover image */}
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-black/15">
                <img
                  src={s.image}
                  alt={s.title}
                  width="640"
                  height="400"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent"
                />
                <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-ink shadow-sm">
                  {s.tag}
                </span>
                <span className="svc-num pointer-events-none absolute -bottom-3 right-3 select-none font-display text-6xl leading-none text-white/45">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>

              <div className="relative flex flex-1 flex-col p-6">
                <h3 className="font-display text-2xl uppercase leading-tight sm:text-3xl">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/90">{s.desc}</p>
                <div className="mt-auto pt-5 text-xs font-semibold text-white/85">{s.stack}</div>
              </div>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  );
}
