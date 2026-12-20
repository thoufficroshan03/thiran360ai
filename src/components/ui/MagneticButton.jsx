import { useEffect, useRef } from "react";
import { gsap } from "../../lib/gsap";
import { device } from "../../lib/device";

// Button that leans toward the cursor. Plain button on touch devices.
export default function MagneticButton({ as: Tag = "a", children, className = "", ...props }) {
  const ref = useRef(null);

  useEffect(() => {
    if (device.coarse || device.reduced) return;
    const el = ref.current;
    const x = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.5)" });
    const y = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.5)" });

    const move = (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.25);
      y((e.clientY - r.top - r.height / 2) * 0.25);
    };
    const leave = () => {
      x(0);
      y(0);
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
    <Tag ref={ref} className={`inline-flex items-center justify-center ${className}`} {...props}>
      {children}
    </Tag>
  );
}
