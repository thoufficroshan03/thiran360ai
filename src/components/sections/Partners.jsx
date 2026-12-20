import { partners } from "../../data/siteData";
import { PALETTE } from "../../lib/theme";

const group = [...partners, ...partners, ...partners, ...partners];

// Two identical groups + translateX(-50%) = seamless infinite loop.
export default function Partners() {
  return (
    <section aria-label="Technology partners" className="overflow-hidden border-y border-ink/10 bg-white/40 py-8">
      <div className="animate-marquee">
        {[0, 1].map((n) => (
          <div key={n} aria-hidden={n === 1} className="flex shrink-0 items-center gap-14 pr-14">
            {group.map((p, i) => (
              <div key={i} className="flex items-center gap-4 whitespace-nowrap">
                <span className="font-display text-4xl uppercase sm:text-6xl" style={{ color: PALETTE[i % PALETTE.length] }}>
                  {p.name}
                </span>
                <span className="rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">{p.role}</span>
                <span className="text-3xl text-ink/30">✺</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
