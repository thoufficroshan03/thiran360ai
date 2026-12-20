import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { gsap, ScrollTrigger } from "../../lib/gsap";
import { appState, lenisRef } from "../../lib/store";

const links = [
  { name: "Services", href: "#services" },
  { name: "Products", href: "#products" },
  { name: "About", href: "#about" },
  { name: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const bar = useRef(null);
  const openRef = useRef(false);
  openRef.current = open;

  // Highlight the current section + hide the bar when scrolling down, show it when scrolling up.
  useEffect(() => {
    const spies = links.map((l) =>
      ScrollTrigger.create({
        trigger: l.href,
        start: "top 55%",
        end: "bottom 55%",
        onToggle: (s) => s.isActive && setActive(l.href),
      })
    );
    const hide = gsap.to(bar.current, { yPercent: -140, duration: 0.35, ease: "power3.out", paused: true });
    const dir = ScrollTrigger.create({
      start: 140,
      end: "max",
      onUpdate: (s) => (s.direction === 1 && !openRef.current ? hide.play() : hide.reverse()),
    });
    return () => {
      spies.forEach((s) => s.kill());
      dir.kill();
      hide.kill();
    };
  }, []);

  // Lock page scroll while the mobile menu is open.
  useEffect(() => {
    const lenis = lenisRef.current;
    if (open) {
      lenis?.stop();
      document.body.style.overflow = "hidden";
    } else {
      if (appState.ready) lenis?.start();
      document.body.style.overflow = "";
    }
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  function go(e, href) {
    const lenis = lenisRef.current;
    setOpen(false);
    if (lenis) {
      e.preventDefault();
      lenis.start();
      lenis.scrollTo(href, { offset: -16, duration: 1.25 });
    }
  }

  return (
    <>
      <header ref={bar} className="fixed left-0 right-0 top-4 z-40 px-4">
        <nav
          aria-label="Main"
          className="glass mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-4 py-2.5 sm:px-5"
        >
          <a
            href="#home"
            onClick={(e) => go(e, "#home")}
            className="flex items-center gap-2.5 font-display text-2xl uppercase tracking-wide"
          >
            <img
              src="/images/thiran-mark.png"
              alt=""
              width="36"
              height="36"
              className="h-9 w-9 shrink-0 object-contain"
            />
            <span>
              Thiran<span className="text-accent">360AI</span>
            </span>
          </a>

          <div className="hidden items-center gap-7 text-sm font-medium md:flex">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={(e) => go(e, l.href)}
                className={`transition hover:text-accent ${active === l.href ? "text-accent" : "text-ink/75"}`}
              >
                {l.name}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <a
              href="#contact"
              onClick={(e) => go(e, "#contact")}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-accent"
            >
              Start project <ArrowUpRight size={16} />
            </a>
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-xl md:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </nav>
      </header>

      <div
        id="mobile-menu"
        className={`fixed inset-0 z-30 flex flex-col justify-center gap-6 bg-bg/95 px-8 backdrop-blur-md transition-all duration-300 md:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        {links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            onClick={(e) => go(e, l.href)}
            className="font-display text-5xl uppercase"
          >
            {l.name}
          </a>
        ))}
      </div>
    </>
  );
}
