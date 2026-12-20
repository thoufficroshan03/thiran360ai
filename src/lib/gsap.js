import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
gsap.config({ nullTargetWarn: false });
// Mobile browsers resize on URL-bar show/hide; don't rebuild every trigger for that.
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };
