import { useEffect, useRef } from "react";
import { ScrollTrigger } from "../../lib/gsap";

export default function ScrollProgress() {
  const bar = useRef(null);
  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (s) => {
        bar.current.style.transform = `scaleX(${s.progress})`;
      },
    });
    return () => st.kill();
  }, []);

  return (
    <div
      ref={bar}
      aria-hidden="true"
      className="fixed left-0 right-0 top-0 z-[60] h-[2px] origin-left scale-x-0 bg-gradient-to-r from-accent to-accent2"
    />
  );
}
