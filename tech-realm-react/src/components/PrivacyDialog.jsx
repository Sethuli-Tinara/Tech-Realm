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
      <p className="eyebrow">DESIGN PREVIEW</p>
      <h2 id="privacy-title">Your privacy</h2>
      <p>
        This preview does not submit or store contact messages or waitlist
        registrations. Product conversations and career examples are
        illustrative and do not send data to an AI service.
      </p>
      <p>
        “Prepare email” opens your email app with the details you enter. Your
        email provider processes a message only if you choose to send it. The
        early-access email request is not a confirmed registration.
      </p>
      <p>
        Your theme preference is saved in this browser’s local storage. You can
        change it at any time using the Light / Dark switch.
      </p>
      <p>
        An approved privacy notice and secure submission service are required
        before direct registration can open. Hosting providers may process
        technical access logs under their own policies.
      </p>
      <a href="mailto:inquiries@techrealm.lk">Contact the team about privacy</a>
    </dialog>
  );
}
