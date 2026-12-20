import { useGsap } from "../../hooks/useGsap";
import { revealHeadings, revealCards } from "../../lib/animations";
import { PALETTE } from "../../lib/theme";
import { brandPillars } from "../../data/siteData";
import SplitWords from "../ui/SplitWords";
import TiltCard from "../ui/TiltCard";
import Counter from "../ui/Counter";

export default function About() {
  const scope = useGsap((_, el) => {
    revealHeadings(el);
    revealCards(el.querySelectorAll(".pillar"), el.querySelector(".pillars"));
  }, []);

  return (
    <section id="about" data-scene ref={scope} className="mx-auto max-w-7xl px-6 py-24">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">About Thiran360AI</p>
        <h2 data-words className="mt-3 font-display text-5xl sm:text-7xl">
          <SplitWords text="Where innovation meets" accent="excellence" />
        </h2>
      </div>

      <div className="pillars mt-14 grid gap-6 md:grid-cols-3">
        {brandPillars.map((p, i) => {
          const color = PALETTE[(i + 3) % PALETTE.length];
          return (
            <TiltCard
              key={p.title}
              className="pillar glass group flex flex-col overflow-hidden rounded-3xl text-center"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink/5">
                <img
                  src={p.image}
                  alt={`${p.title} — ${p.subtitle}`}
                  width="640"
                  height="400"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent"
                />
              </div>
              <div className="flex flex-1 flex-col p-7">
                <div
                  className="font-display text-6xl uppercase leading-none"
                  style={{ color }}
                >
                  {p.title}
                </div>
                <div className="mt-2 text-sm font-semibold text-ink">{p.subtitle}</div>
                <p className="mt-3 text-sm leading-relaxed text-ink/75">{p.desc}</p>
              </div>
            </TiltCard>
          );
        })}
      </div>

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Counter target={50} suffix="+" label="Projects completed" />
        <Counter target={3} suffix="+" label="Global cloud tie-ups" />
        <Counter target={25} suffix="+" label="Team members" />
        <Counter target={5} suffix="+" label="Years of experience" />
      </div>
    </section>
  );
}
