export default function Partners() {
  return (
    <section className="partners light section" id="partners">
      <div className="chapter-content">
        <p className="eyebrow">OUR PARTNERS</p>
        <h2 className="reveal">
          Moving forward, <br />
          together.
        </h2>
        <div className="partner-logo-grid" aria-label="Confirmed partners">
          <figure className="partner-logo opti5-logo">
            <div className="logo-viewport">
              <img
                src="/assets/partners/opti5.png"
                alt="Opti5 Labs"
                width="6000"
                height="6000"
                loading="lazy"
              />
            </div>
            <figcaption>Opti5 Labs</figcaption>
          </figure>
          <figure className="partner-logo">
            <img
              src="/assets/partners/uyan.png"
              alt="UYAN Tech Private Limited"
              width="152"
              height="112"
              loading="lazy"
            />
            <figcaption>UYAN Tech</figcaption>
          </figure>
          <figure className="partner-logo felo-logo">
            <img
              src="/assets/partners/felo.png"
              alt="Felo Global"
              width="400"
              height="400"
              loading="lazy"
            />
            <figcaption>Felo Global</figcaption>
          </figure>
          <figure className="partner-logo cache-logo">
            <img
              src="/assets/partners/cache-me.png"
              alt="Cache Me"
              width="400"
              height="400"
              loading="lazy"
            />
            <figcaption>Cache Me</figcaption>
          </figure>
          <figure className="partner-logo vertex-logo">
            <img
              src="/assets/partners/vertex.png"
              alt="Vertex"
              width="1600"
              height="568"
              loading="lazy"
            />
            <figcaption>Vertex</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
