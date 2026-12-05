export default function PrivacyDialog({ dialogRef }) {
  function outsideClick(event) {
    if (event.target !== event.currentTarget) return;
    const r = event.currentTarget.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      event.currentTarget.close();
  }
  return (
    <dialog
      ref={dialogRef}
      onClick={outsideClick}
      id="privacy-dialog"
      aria-labelledby="privacy-title"
    >
      <button
        onClick={() => dialogRef.current?.close()}
        className="dialog-close"
        aria-label="Close privacy notice"
      >
        Close
      </button>
      <p className="eyebrow">TECH REALM</p>
      <h2 id="privacy-title">Your privacy</h2>
      <p>
        When you join the waitlist, Tech Realm stores your name, email address,
        signup time and consent to receive a launch invitation. Registrations
        are stored in our Neon PostgreSQL database through our Vercel-hosted
        submission service. Only the team’s authorized administrators can access
        the list. Product conversations and career examples are illustrative and
        do not send data to an AI service.
      </p>
      <p>
        “Prepare email” opens your email app with the details you enter. Your
        email provider processes a message only if you choose to send it. The
        contact form uses this email-draft flow; the waitlist saves directly.
      </p>
      <p>
        Your theme preference is saved in this browser’s local storage. You can
        change it at any time using the Light / Dark switch.
      </p>
      <p>
        We use your waitlist details to send your launch invitation, not for
        unrelated marketing. You can request removal or opt out at
        inquiries@techrealm.lk. We keep the details until invitations have been
        sent, or until you request deletion. To limit spam, we temporarily keep
        a hashed network identifier; raw IP addresses are not stored in our
        waitlist database. Hosting providers may process technical access logs
        under their own policies.
      </p>
      <a href="mailto:inquiries@techrealm.lk">Contact the team about privacy</a>
    </dialog>
  );
}
