import { useLayoutEffect, useRef } from "react";
import { gsap } from "../lib/gsap";

/**
 * Scoped GSAP setup that adapts to the device:
 *  - skipped entirely for prefers-reduced-motion (content simply stays visible)
 *  - re-runs when the viewport crosses the desktop breakpoint (phone rotate, window resize)
 *  - everything is reverted on unmount (safe with React StrictMode)
 * setup(conditions, element) may return a cleanup function.
 */
export function useGsap(setup, deps = []) {
  const scope = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(scope.current);
    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 1024px)" },
      (ctx) => {
        if (!ctx.conditions.motion) return;
        return setup(ctx.conditions, scope.current);
      }
    );
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return scope;
}
