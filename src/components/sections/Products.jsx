import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Globe, Smartphone, Workflow, Cpu } from "lucide-react";
import { gsap, ScrollTrigger } from "../../lib/gsap";
import { useGsap } from "../../hooks/useGsap";
import { revealHeadings } from "../../lib/animations";
import { goTo } from "../../lib/nav";
import { device } from "../../lib/device";
import { PALETTE } from "../../lib/theme";
import { productCategories } from "../../data/siteData";
import SplitWords from "../ui/SplitWords";

const ICONS = { "web-apps": Globe, "mobile-apps": Smartphone, automation: Workflow, iot: Cpu };
const ALL = productCategories.flatMap((c) =>
  c.items.map((item) => ({ ...item, cat: c.id, catLabel: c.label }))
);
const FILTERS = [{ id: "all", label: "All products" }, ...productCategories];

export default function Products() {
  const [tab, setTab] = useState("all");
  const gridRef = useRef(null);
  const first = useRef(true);
  const scope = useGsap((_, el) => revealHeadings(el), []);
  const list = tab === "all" ? ALL : ALL.filter((p) => p.cat === tab);

  // Initial scroll-triggered one-by-one reveal as the user scrolls down through the product cards.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll(".pcard"));
    if (!cards.length) return;

    if (device.reduced) {
      gsap.set(cards, { opacity: 1, y: 0, scale: 1 });
      return;
    }

    if (first.current) {
      first.current = false;
      const reveal = (els) => {
        gsap.to(els, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.6,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "opacity,transform",
          overwrite: true,
        });
      };
      // Only hide cards currently below the fold so jumping via anchor link never leaves cards invisible.
      const pending = cards.filter((c) => c.getBoundingClientRect().top > window.innerHeight * 0.95);
      if (!pending.length) return;
      gsap.set(pending, { opacity: 0, y: 32, scale: 0.96 });
      const batch = ScrollTrigger.batch(pending, {
        start: "top 92%",
        once: true,
        interval: 0.07,
        onEnter: reveal,
        onEnterBack: reveal,
      });
      return () => batch.forEach((st) => st.kill());
    }

    // On tab switch: smooth staggered reveal + refresh ScrollTrigger so sections below stay aligned.
    const tween = gsap.fromTo(
      cards,
      { opacity: 0, y: 28, scale: 0.96 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.52,
        stagger: 0.055,
        ease: "power3.out",
        clearProps: "opacity,transform",
        overwrite: true,
      }
    );
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(raf);
      tween.progress(1);
      tween.kill();
    };
  }, [tab]);

  return (
    <section id="products" data-scene ref={scope} className="relative py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-accent">Our products</p>
            <h2 data-words className="mt-3 font-display text-5xl sm:text-7xl">
              <SplitWords text="Twelve products." accent="Pick one." />
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-ink/70">
            Scroll down to explore every product in detail, or filter by category below.
          </p>
        </div>

        <div role="tablist" aria-label="Product categories" className="mt-8 flex flex-wrap gap-2">
          {FILTERS.map((c) => {
            const active = tab === c.id;
            const count = c.id === "all" ? ALL.length : ALL.filter((p) => p.cat === c.id).length;
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(c.id)}
                className={`relative z-20 inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition sm:text-sm ${
                  active ? "bg-ink text-white shadow-md" : "glass hover:bg-white"
                }`}
              >
                <span>{c.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    active ? "bg-white/20 text-white" : "bg-ink/10 text-ink/70"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Clean responsive vertical grid: scrolling down reveals all cards smoothly one by one, never clipped */}
        <div
          ref={gridRef}
          role="tabpanel"
          className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {list.map((p) => {
            const Icon = ICONS[p.cat];
            const idx = ALL.indexOf(p);
            const color = PALETTE[idx % PALETTE.length];
            return (
              <article
                key={p.name}
                style={{ "--c": color }}
                className="pcard group relative flex h-full flex-col overflow-hidden rounded-3xl"
              >
                {/* Product preview image */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink/5">
                  <img
                    src={p.image}
                    alt={`${p.name} — ${p.catLabel}`}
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
                  <span
                    className="absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-xl text-white shadow-lg"
                    style={{ background: color }}
                  >
                    <Icon size={18} />
                  </span>
                  <span className="absolute right-4 top-4 rounded-full bg-white/90 px-2.5 py-1 font-display text-sm leading-none text-ink shadow-sm">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>

                {/* Card content */}
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-2xl uppercase leading-tight text-ink sm:text-3xl">
                    {p.name}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink/75">{p.desc}</p>

                  <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                    <span
                      className="rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
                      style={{ background: `${color}16`, color }}
                    >
                      {p.catLabel}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => goTo(e, "#contact")}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--c)]"
                    >
                      Enquire <ArrowUpRight size={14} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
