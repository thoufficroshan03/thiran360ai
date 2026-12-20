import { useLayoutEffect, useRef } from "react";
import { gsap } from "../../lib/gsap";
import { device } from "../../lib/device";

export default function Counter({ target, suffix = "", label }) {
  const box = useRef(null);
  const num = useRef(null);

  useLayoutEffect(() => {
    if (device.reduced) return; // show the final number straight away
    const state = { v: 0 };
    num.current.textContent = "0";
    const tween = gsap.to(state, {
      v: target,
      duration: 1.8,
      ease: "power2.out",
      scrollTrigger: { trigger: box.current, start: "top 92%", once: true },
      onUpdate: () => {
        if (num.current) num.current.textContent = String(Math.round(state.v));
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      if (num.current) num.current.textContent = String(target);
    };
  }, [target]);

  return (
    <div ref={box} className="glass rounded-3xl p-6 text-center">
      <div className="font-display text-6xl text-gradient">
        <span ref={num}>{target}</span>
        {suffix}
      </div>
      <div className="mt-2 text-sm text-ink/65">{label}</div>
    </div>
  );
}
