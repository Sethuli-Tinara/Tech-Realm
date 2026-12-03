/* Scroll-linked reveals. Elements are tagged at mount (so content is never
   hidden without JS), then eased in once as they enter the viewport. Only
   `translate`, `opacity` and `filter` are animated, leaving `transform` free
   for the GSAP tilt and parallax effects on the same elements. */
const TARGETS = [
  ".section .eyebrow",
  ".section h2",
  ".section .lead",
  ".section h2 ~ p",
  ".experience-option",
  ".feature",
  ".partner-logo",
  ".team-intro",
  ".team-card",
  ".team-proposal",
  ".contact-grid > *",
  ".waitlist-content > *",
  ".footer-top",
  ".footer-bottom",
].join(",");

export function mountReveal() {
  if (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !("IntersectionObserver" in window)
  )
    return () => {};
  const tagged = [],
    seen = new Map();
  document.querySelectorAll(TARGETS).forEach((el) => {
    if (el.closest(".journey") || el.hasAttribute("data-reveal")) return;
    const parent = el.parentElement,
      index = seen.get(parent) ?? 0;
    seen.set(parent, index + 1);
    el.dataset.reveal = "";
    el.style.setProperty("--reveal-i", Math.min(index, 5));
    tagged.push(el);
  });
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
    },
    { rootMargin: "0px 0px -9% 0px", threshold: 0.08 },
  );
  tagged.forEach((el) => observer.observe(el));
  return () => {
    observer.disconnect();
    tagged.forEach((el) => {
      el.removeAttribute("data-reveal");
      el.classList.remove("is-revealed");
      el.style.removeProperty("--reveal-i");
    });
  };
}
