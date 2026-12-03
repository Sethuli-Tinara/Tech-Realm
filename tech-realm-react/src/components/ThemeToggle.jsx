import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { runTransition } from "../transitions.js";
export default function ThemeToggle() {
  const [theme, setTheme] = useState(() =>
    typeof document !== "undefined"
      ? document.documentElement.dataset.theme || "light"
      : "light",
  );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === "dark" ? "#15111d" : "#f6f3f9";
  }, [theme]);
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const change = (event) => {
      let saved;
      try {
        saved = localStorage.getItem("techrealm-theme");
      } catch {}
      if (!["dark", "light"].includes(saved))
        setTheme(event.matches ? "dark" : "light");
    };
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("techrealm-theme", next);
    } catch {}
    document.documentElement.dataset.themeDirection = next;
    runTransition("theme", () => flushSync(() => setTheme(next)));
  }
  return (
    <aside className="appearance-control" aria-label="Appearance">
      <button
        id="theme-toggle"
        className="theme-toggle"
        type="button"
        aria-label={
          "Switch to " + (theme === "dark" ? "light" : "dark") + " theme"
        }
        aria-pressed={theme === "dark"}
        onClick={toggle}
      >
        <span>Light</span>
        <span>Dark</span>
      </button>
    </aside>
  );
}
