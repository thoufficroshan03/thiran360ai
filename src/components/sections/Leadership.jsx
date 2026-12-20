import { gsap } from "../../lib/gsap";
import { useGsap } from "../../hooks/useGsap";
import SplitWords from "../ui/SplitWords";

export default function Leadership() {
  // The quote lights up word by word as you scroll through it.
  const scope = useGsap((_, el) => {
    gsap.fromTo(
      el.querySelectorAll(".sw"),
      { opacity: 0.2 },
      {
        opacity: 1,
        stagger: 0.08,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top 75%", end: "center 45%", scrub: true },
      }
    );
  }, []);

  return (
    <section ref={scope} className="mx-auto max-w-5xl px-6 py-24">
      <figure className="glass rounded-[2rem] p-8 text-center sm:p-12">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-md ring-1 ring-ink/10">
          <img
            src="/images/thiran-mark.png"
            alt="Thiran 360 AI"
            width="44"
            height="44"
            className="h-11 w-11 object-contain"
          />
        </div>
        <blockquote className="font-display text-2xl uppercase leading-tight sm:text-5xl">
          <SplitWords
            mask={false}
            text="“At Thiran, our vision is to empower innovation through intelligence — creating tech that doesn’t just work, but inspires.”"
          />
        </blockquote>
        <figcaption className="mt-8 flex items-center justify-center gap-3.5">
          <span
            aria-hidden="true"
            className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-[#2563eb] to-[#0d9488] font-display text-base text-white shadow-md"
          >
            MG
          </span>
          <div className="text-left">
            <div className="text-sm font-semibold text-accent">Maanickavasagar G</div>
            <div className="text-xs text-ink/65">Chief Executive Officer &amp; Founder</div>
          </div>
        </figcaption>
      </figure>
    </section>
  );
}
