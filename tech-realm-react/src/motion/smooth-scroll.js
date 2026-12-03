import { gsap } from "gsap";

/* Inertial wheel scrolling and eased anchor glides, built on GSAP's ticker so
   ScrollTrigger scrubs (pinned phone and house sequences) stay in lock-step.
   Touch, keyboard, scrollbar drags and reduced-motion users keep native scroll. */
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const maxScroll = () =>
  Math.max(0, document.documentElement.scrollHeight - innerHeight);

let controller = null;

function scrollableAncestor(node, deltaY) {
  for (; node && node !== document.body; node = node.parentElement) {
    if (node.tagName === "TEXTAREA" || node.tagName === "DIALOG") return true;
    const style = getComputedStyle(node);
    if (
      /(auto|scroll)/.test(style.overflowY) &&
      node.scrollHeight > node.clientHeight + 1 &&
      (deltaY < 0
        ? node.scrollTop > 0
        : node.scrollTop + node.clientHeight < node.scrollHeight - 1)
    )
      return true;
  }
  return false;
}

export function mountSmoothScroll() {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  if (reduce.matches) return { scrollTo: null, dispose() {} };
  let target = scrollY,
    current = scrollY,
    glide = null;
  const stopGlide = () => {
    glide?.kill();
    glide = null;
  };
  // Frame-rate independent damping: ~0.09s time constant feels weighty but quick.
  const tick = (_, deltaTime) => {
    if (glide) return;
    const gap = target - current;
    if (Math.abs(gap) < 0.1) {
      if (current !== target) {
        current = target;
        scrollTo(0, current);
      }
      return;
    }
    current += gap * (1 - Math.exp(-deltaTime / 95));
    scrollTo(0, current);
  };
  const onWheel = (event) => {
    if (
      event.ctrlKey ||
      event.defaultPrevented ||
      document.querySelector("dialog[open]") ||
      scrollableAncestor(event.target, event.deltaY)
    )
      return;
    event.preventDefault();
    stopGlide();
    const unit =
      event.deltaMode === 1 ? 34 : event.deltaMode === 2 ? innerHeight : 1;
    target = clamp(target + event.deltaY * unit, 0, maxScroll());
  };
  // Anything that moves the page natively (keys, scrollbar, find-in-page) resyncs.
  const onScroll = () => {
    if (!glide && Math.abs(scrollY - current) > 2) {
      current = target = scrollY;
    }
  };
  const interrupt = () => {
    if (glide) {
      stopGlide();
      current = target = scrollY;
    }
  };
  addEventListener("wheel", onWheel, { passive: false });
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("touchstart", interrupt, { passive: true });
  addEventListener("keydown", interrupt);
  gsap.ticker.add(tick);
  return {
    scrollTo(top) {
      stopGlide();
      const start = scrollY,
        end = clamp(top, 0, maxScroll()),
        distance = Math.abs(end - start);
      if (distance < 2) return;
      const proxy = { y: start };
      glide = gsap.to(proxy, {
        y: end,
        duration: clamp(0.7 + distance / 2600, 0.9, 2.1),
        ease: "power3.inOut",
        onUpdate: () => {
          current = target = proxy.y;
          scrollTo(0, proxy.y);
        },
        onComplete: () => {
          glide = null;
          current = target = end;
        },
      });
    },
    dispose() {
      stopGlide();
      removeEventListener("wheel", onWheel);
      removeEventListener("scroll", onScroll);
      removeEventListener("touchstart", interrupt);
      removeEventListener("keydown", interrupt);
      gsap.ticker.remove(tick);
    },
  };
}
export const getSmoothScroll = () => controller;
export function setSmoothScroll(value) {
  controller = value;
}
