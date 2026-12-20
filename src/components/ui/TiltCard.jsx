import { useEffect, useRef } from "react";
import { gsap } from "../../lib/gsap";
import { device } from "../../lib/device";

// 3D hover tilt. Disabled on touch screens and for reduced-motion users.
export default function TiltCard({ children, className = "", ...rest }) {
  const ref = useRef(null);

  useEffect(() => {
    if (device.coarse || device.reduced) return;
    const el = ref.current;
    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.5, ease: "power3.out" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.5, ease: "power3.out" });

    const move = (e) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 12);
      rx((0.5 - (e.clientY - r.top) / r.height) * 12);
    };
    const leave = () => {
      rx(0);
      ry(0);
    };

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      gsap.killTweensOf(el);
    };
  }, []);

  return (
    <div ref={ref} className={`will-change-transform ${className}`} {...rest}>
      {children}
    </div>
  );
}
