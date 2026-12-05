import { useRef, useState } from "react";
export default function Waitlist({ onPrivacy }) {
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (submitting.current || !form.reportValidity()) return;
    const data = new FormData(form);
    submitting.current = true;
    setPending(true);
    setStatus("Saving your place…");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          consent: data.get("consent") === "on",
          website: data.get("website"),
        }),
        signal: controller.signal,
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true)
        throw new Error(
          result?.error || "We could not save your signup. Please try again.",
        );
      form.reset();
      setStatus(
        "You’re on the list! We’ll email you when Tech Realm launches.",
      );
    } catch (error) {
      setStatus(
        error.name === "AbortError"
          ? "The request took too long. Please try again; repeat signups won’t create duplicates."
          : error instanceof TypeError
            ? "We couldn’t connect. Check your internet connection and try again."
            : error.message ||
              "We could not save your signup. Please try again.",
      );
    } finally {
      clearTimeout(timeout);
      submitting.current = false;
      setPending(false);
    }
  }

  return (
    <section className="waitlist dark section" id="waitlist">
      <div className="chapter-content">
        <p className="eyebrow">EARLY ACCESS</p>
        <div
          className="waitlist-art scene"
          data-scene="waitlist"
          role="img"
          aria-label="Architectural pathways converge at a shared destination"
        >
          <div className="architecture-fallback" aria-hidden="true">
            <div></div>
            <div></div>
            <div></div>
          </div>
        </div>
        <div className="waitlist-content">
          <h2 className="reveal">
            Your next chapter.
            <br />
            Be there at the start.
          </h2>
          <p>Be among the first to try Tech Realm.</p>
          <form id="waitlist-form" onSubmit={submit} aria-busy={pending}>
            <label htmlFor="waitlist-name">Full name</label>
            <div className="waitlist-input waitlist-name-input">
              <input
                id="waitlist-name"
                name="name"
                autoComplete="name"
                placeholder="Your name"
                required
                maxLength="100"
                disabled={pending}
              />
            </div>
            <label htmlFor="waitlist-email">Email address</label>
            <div className="waitlist-input">
              <input
                id="waitlist-email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
                maxLength="254"
                disabled={pending}
              />
              <button
                className="button primary"
                type="submit"
                disabled={pending}
              >
                {pending ? "Joining…" : "Join the Waitlist"}
              </button>
            </div>
            <label className="waitlist-consent">
              <input
                type="checkbox"
                name="consent"
                required
                disabled={pending}
              />
              <span>
                Email me when Tech Realm launches. I can opt out by contacting
                inquiries@techrealm.lk.
              </span>
            </label>
            <div className="waitlist-honeypot" aria-hidden="true">
              <label htmlFor="waitlist-website">Leave this field empty</label>
              <input
                id="waitlist-website"
                name="website"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>
            <p className="form-status" id="waitlist-status" role="status">
              {status}
            </p>
          </form>
          <button className="privacy-link" onClick={onPrivacy}>
            About your privacy
          </button>
        </div>
      </div>
    </section>
  );
}
