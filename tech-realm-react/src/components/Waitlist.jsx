import { useState } from "react";
import { emailDraft } from "../data/content.js";
export default function Waitlist({ onPrivacy }) {
  const [status, setStatus] = useState(
    "Registration isn’t connected yet. Prepare an email request to the team; this does not add you to a waitlist.",
  );
  function submit(event) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    const email = new FormData(event.currentTarget).get("email");
    window.location.href = emailDraft(
      "Tech Realm early-access request",
      `Hello Tech Realm,\n\nI’m interested in early access. Please let me know how to register.\n\nMy email: ${email}`,
    );
    setStatus(
      "Email draft requested. Send it from your email app to contact the team. You have not been added to a waitlist.",
    );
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
          <form id="waitlist-form" onSubmit={submit}>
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
              />
              <button className="button primary" type="submit">
                Request early access by email
              </button>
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
