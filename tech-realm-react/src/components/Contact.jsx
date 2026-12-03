import { useState } from "react";
import { emailDraft } from "../data/content.js";
export default function Contact() {
  const [status, setStatus] = useState(
    "This opens your email app. Nothing is sent automatically.",
  );
  function submit(event) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    const d = new FormData(event.currentTarget);
    window.location.href = emailDraft(
      String(d.get("subject")),
      `Name: ${d.get("name")}\nReply email: ${d.get("email")}\n\n${d.get("message")}`,
    );
    setStatus(
      "Email draft requested. Review and send it in your email app. If it did not open, email inquiries@techrealm.lk directly.",
    );
  }

  return (
    <section className="contact light section" id="contact">
      <div className="chapter-content">
        <p className="eyebrow">CONTACT</p>
        <span className="brand-watermark watermark-contact" aria-hidden="true">
          ✧
        </span>
        <div className="contact-grid">
          <div>
            <h2 className="reveal">
              Good things
              <br />
              begin with a<br />
              conversation.
            </h2>
            <p>
              Have a question, feedback or an idea for collaboration? We’d love
              to hear from you.
            </p>
            <div className="contact-links">
              <a href="mailto:inquiries@techrealm.lk">inquiries@techrealm.lk</a>
              <a
                href="https://www.instagram.com/techrealm.lk/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram / @techrealm.lk
              </a>
            </div>
          </div>
          <form id="contact-form" onSubmit={submit}>
            <p className="form-note">
              Compose a message here, then send it in your email app.
            </p>
            <div className="form-row">
              <label>
                Full name
                <input
                  name="name"
                  autoComplete="name"
                  required
                  maxLength="100"
                />
              </label>
              <label>
                Email address
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength="254"
                />
              </label>
            </div>
            <label>
              Subject
              <input name="subject" required maxLength="150" />
            </label>
            <label>
              Message
              <textarea
                name="message"
                rows="4"
                required
                maxLength="5000"
              ></textarea>
            </label>
            <button className="button dark-button" type="submit">
              Prepare email
            </button>
            <p className="form-status" id="contact-status" role="status">
              {status}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
