// Shared, non-reactive state. Read inside the render loop so scrolling never triggers React re-renders.
export const scrollState = { progress: 0, section: 0, velocity: 0 };
export const lenisRef = { current: null };

// "ready" = preloader finished; hero intro + scroll unlock wait for it.
export const appState = { ready: false };
const waiting = new Set();

export function onReady(fn) {
  if (appState.ready) {
    fn();
    return () => {};
  }
  waiting.add(fn);
  return () => waiting.delete(fn);
}

export function setReady() {
  if (appState.ready) return;
  appState.ready = true;
  waiting.forEach((fn) => fn());
  waiting.clear();
}
