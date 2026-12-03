export default function Footer({ onPrivacy }) {
  return (
    <footer className="dark section">
      <div className="footer-top">
        <a className="wordmark" href="#top">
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
        <p>Find your path in tech.</p>
        <a href="#top" className="text-link">
          Back to top
        </a>
      </div>
      <nav aria-label="Footer navigation">
        <a href="#how-it-works">How It Works</a>
        <a href="#features">Features</a>
        <a href="#partners">Partners</a>
        <a href="#team">Team</a>
        <a href="#contact">Contact</a>
        <a
          href="https://www.instagram.com/techrealm.lk/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Instagram
        </a>
        <button onClick={onPrivacy}>Privacy Notice</button>
      </nav>
      <div className="footer-bottom">
        <span>© 2026 Tech Realm</span>
        <span>A SOFTWARE DEVELOPMENT GROUP PROJECT</span>
      </div>
      <div className="footer-wordmark" aria-hidden="true">
        techrealm.
      </div>
    </footer>
  );
}
