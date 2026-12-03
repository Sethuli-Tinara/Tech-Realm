import { getSmoothScroll } from "./motion/smooth-scroll.js";
let active;
export function runTransition(kind, update) {
  active?.skipTransition();
  const root = document.documentElement;
  if (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !document.startViewTransition
  ) {
    update();
    return;
  }
  root.dataset.transition = kind;
  const transition = document.startViewTransition(update);
  active = transition;
  transition.ready.catch(() => {});
  transition.updateCallbackDone.catch(() => {});
  transition.finished
    .catch(() => {})
    .finally(() => {
      if (active === transition) {
        active = null;
        delete root.dataset.transition;
      }
    });
}
export function navigateChapter(top) {
  const smooth = getSmoothScroll();
  if (smooth?.scrollTo) return smooth.scrollTo(top);
  window.scrollTo({
    top,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}
