// Detects what the visitor's device can handle, once, and picks a quality tier.
//   high   : desktop / strong laptop
//   medium : tablets, phones, older laptops
//   low    : weak phones (fewer particles, no vertex distortion, no antialias)
//   static : no WebGL, reduced-motion or data-saver -> CSS-only background
const mq = (q) => window.matchMedia(q).matches;

function detect() {
  const nav = navigator;
  const coarse = mq("(pointer: coarse)");
  const reduced = mq("(prefers-reduced-motion: reduce)");
  const saveData = !!nav.connection?.saveData;
  const cores = nav.hardwareConcurrency || 4;
  const memory = nav.deviceMemory || 4;

  let webgl = false;
  try {
    const c = document.createElement("canvas");
    webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    webgl = false;
  }

  const mobile = window.innerWidth < 768 || (coarse && window.innerWidth < 1100);
  const weak = cores <= 4 || memory <= 2;

  let tier = "high";
  if (!webgl || reduced || saveData) tier = "static";
  else if (mobile && weak) tier = "low";
  else if (mobile || weak) tier = "medium";

  const presets = {
    high: { dpr: [1, 2], particles: 900, detail: 3, distort: true, aa: true },
    medium: { dpr: [1, 1.5], particles: 450, detail: 2, distort: true, aa: false },
    low: { dpr: 1, particles: 200, detail: 1, distort: false, aa: false },
    static: { dpr: 1, particles: 0, detail: 0, distort: false, aa: false },
  };

  return { tier, mobile, coarse, reduced, webgl, ...presets[tier] };
}

export const device = detect();
document.documentElement.dataset.tier = device.tier;
