import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "../../lib/gsap";
import { setReady } from "../../lib/store";
import { device } from "../../lib/device";

export default function Preloader() {
  const root = useRef(null);
  const bar = useRef(null);
  const count = useRef(null);
  const [gone, setGone] = useState(false);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      let leaving = false;
      const leave = () => {
        if (leaving) return;
        leaving = true;
        setReady(); // unlocks scrolling and starts the hero intro as the curtain lifts
        gsap.to(root.current, {
          yPercent: -100,
          duration: device.reduced ? 0.01 : 0.78,
          delay: 0.12,
          ease: "expo.inOut",
          onComplete: () => setGone(true),
        });
      };

      if (device.reduced) {
        leave();
        return;
      }

      const counter = { v: 0 };
      const tl = gsap.timeline();

      // Step 1: Thiran logo mark smoothly enters first with soft scale + lift
      tl.fromTo(
        ".pl-logo-ring",
        { scale: 0.65, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.65, ease: "expo.out" },
        0
      )
        .fromTo(
          ".pl-logo",
          { scale: 0.72, opacity: 0, y: 14 },
          { scale: 1, opacity: 1, y: 0, duration: 0.7, ease: "back.out(1.4)" },
          0.08
        )
        // Step 2: "THIRAN 360 AI" reveals smoothly right after the logo
        .fromTo(
          ".pl-word",
          { yPercent: 115, opacity: 0 },
          { yPercent: 0, opacity: 1, stagger: 0.09, duration: 0.62, ease: "expo.out" },
          0.52
        )
        .fromTo(
          ".pl-tagline",
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" },
          0.88
        )
        // Continuous sleek progress counter + bar
        .to(
          counter,
          {
            v: 100,
            duration: 1.55,
            ease: "power2.inOut",
            onUpdate: () => {
              const p = counter.v / 100;
              if (count.current) count.current.textContent = String(Math.round(counter.v)).padStart(3, "0");
              if (bar.current) bar.current.style.transform = `scaleX(${p})`;
            },
          },
          0.05
        )
        .add(() => (document.fonts?.ready ?? Promise.resolve()).then(leave));

      gsap.delayedCall(3.6, leave); // failsafe: never trap the visitor
    }, root);
    return () => ctx.revert();
  }, []);

  if (gone) return null;

  return (
    <div
      ref={root}
      aria-label="Loading Thiran 360 AI"
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center px-6"
      style={{
        background:
          "radial-gradient(circle at 50% 42%, #ffffff 0%, #eaf4ff 48%, #dbeafe 100%)",
      }}
    >
      {/* Animated Logo Emblem */}
      <div className="relative flex items-center justify-center">
        <div
          aria-hidden="true"
          className="pl-logo-ring absolute h-40 w-40 rounded-full border border-[#0ea5e9]/30 bg-white/70 shadow-[0_20px_60px_-15px_rgba(37,99,235,0.28)] sm:h-48 sm:w-48"
        />
        <img
          src="/images/thiran-mark.png"
          alt="Thiran 360 AI logo"
          width="148"
          height="148"
          className="pl-logo relative h-28 w-28 object-contain drop-shadow-sm sm:h-36 sm:w-36"
        />
      </div>

      {/* Brand Wordmark revealed right after logo */}
      <div className="mt-7 flex items-baseline gap-2.5 font-display text-4xl uppercase tracking-wide sm:gap-3.5 sm:text-6xl">
        <span className="inline-block overflow-hidden pb-[0.1em]">
          <span className="pl-word inline-block bg-gradient-to-r from-[#2563eb] via-[#0284c7] to-[#0d9488] bg-clip-text text-transparent">
            Thiran
          </span>
        </span>
        <span className="inline-block overflow-hidden pb-[0.1em]">
          <span className="pl-word inline-block text-[#1a1233]">360</span>
        </span>
        <span className="inline-block overflow-hidden pb-[0.1em]">
          <span className="pl-word inline-block bg-gradient-to-r from-[#0284c7] to-[#0d9488] bg-clip-text text-transparent">
            AI
          </span>
        </span>
      </div>

      <p className="pl-tagline mt-2.5 text-xs font-semibold uppercase tracking-[0.26em] text-[#1a1233]/60 sm:text-sm">
        Intelligent Digital Experiences
      </p>

      {/* Bottom slim progress indicator */}
      <div className="absolute bottom-8 left-1/2 flex w-[min(280px,78vw)] -translate-x-1/2 items-center gap-3">
        <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#1a1233]/10">
          <div
            ref={bar}
            className="h-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-[#2563eb] to-[#0d9488]"
          />
        </div>
        <span
          ref={count}
          className="w-8 text-right font-display text-xs tabular-nums text-[#1a1233]/60"
        >
          000
        </span>
      </div>
    </div>
  );
}
