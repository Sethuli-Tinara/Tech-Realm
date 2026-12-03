import { useEffect, useRef, useState } from "react";
import { navLinks } from "../data/content.js";
export default function Header() {
  const [open, setOpen] = useState(false),
    [scrolled, setScrolled] = useState(false),
    [current, setCurrent] = useState("top"),
    [hidden, setHidden] = useState(false);
  const menu = useRef(null),
    progress = useRef(null),
    openRef = useRef(false);
  openRef.current = open;
  useEffect(() => {
    // Hide on scroll down, return on scroll up; a hairline shows reading progress.
    let last = scrollY,
      frame = 0;
    const update = () => {
      frame = 0;
      const y = scrollY,
        max = document.documentElement.scrollHeight - innerHeight;
      progress.current?.style.setProperty("--progress", max > 0 ? y / max : 0);
      if (Math.abs(y - last) > 6) {
        setHidden(y > 480 && y > last && !openRef.current);
        last = y;
      }
      if (y < 120) setHidden(false);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  useEffect(() => {
    const escape = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        if (open) menu.current?.focus();
      }
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open]);
  useEffect(() => {
    const top = new IntersectionObserver(
      ([entry]) => setScrolled(!entry.isIntersecting),
      { rootMargin: "-85px 0px 0px 0px" },
    );
    const hero = document.querySelector("#top");
    if (hero) top.observe(hero);
    const sections = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setCurrent(entry.target.id);
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );
    ["top", ...navLinks.map(([id]) => id)].forEach((id) => {
      const el = document.getElementById(id);
      if (el) sections.observe(el);
    });
    return () => {
      top.disconnect();
      sections.disconnect();
    };
  }, []);
  return (
    <header
      className={
        "nav" + (scrolled ? " scrolled" : "") + (hidden ? " is-hidden" : "")
      }
      onFocus={() => setHidden(false)}
    >
      <a className="wordmark" href="#top" aria-label="Tech Realm home">
        <span className="brand-logo">
          <span className="brand-symbol">
            <img
              src="/assets/brand/tech-realm-mark.png"
              alt=""
              aria-hidden="true"
            />
          </span>
          <span>Tech Realm</span>
        </span>
      </a>
      <nav
        id="navigation"
        className={open ? "open" : ""}
        aria-label="Main navigation"
      >
        {navLinks.map(([id, label]) => (
          <a
            key={id}
            href={"#" + id}
            aria-current={current === id ? "location" : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </a>
        ))}
      </nav>
      <div className="nav-actions">
        <a
          className="button nav-cta"
          href="#waitlist"
          onClick={() => setOpen(false)}
        >
          Join the Waitlist
        </a>
      </div>
      <button
        ref={menu}
        className="menu"
        aria-controls="navigation"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        Menu
      </button>
      <span ref={progress} className="scroll-progress" aria-hidden="true" />
    </header>
  );
}
