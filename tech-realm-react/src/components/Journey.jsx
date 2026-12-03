export default function Journey({ phase = "Foundation", stage = 0 }) {
  return (
    <section className="journey dark" id="how-it-works">
      <div className="journey-pin section">
        <p className="eyebrow">YOUR JOURNEY</p>
        <h2 className="reveal">
          Build your future.
          <br />
          One step at a time.
        </h2>
        <div
          className="journey-art scene"
          data-scene="journey"
          role="img"
          aria-label="A house assembles from foundation, structure and walls to its finished roof and windows as you scroll"
        >
          <div className="architecture-fallback" aria-hidden="true">
            <div></div>
            <div></div>
            <div></div>
          </div>
        </div>
        <div className="house-build-label">
          <span>BUILDING YOUR NEXT CHAPTER</span>
          <strong id="house-phase" aria-live="polite">
            {phase}
          </strong>
        </div>
        <div className="journey-stages">
          <article
            data-stage="0"
            className={stage === 0 ? "stage active" : "stage"}
          >
            <span className="stage-number">01</span>
            <div>
              <h3>Share your interests</h3>
              <p>
                Lay the foundation. Start with what you enjoy, what makes you
                curious, and what you’d like to learn.
              </p>
            </div>
          </article>
          <article
            data-stage="1"
            className={stage === 1 ? "stage active" : "stage"}
          >
            <span className="stage-number">02</span>
            <div>
              <h3>Explore career paths</h3>
              <p>
                Give your ideas structure. Discover technology roles, the skills
                behind them, and possible directions to explore.
              </p>
            </div>
          </article>
          <article
            data-stage="2"
            className={stage === 2 ? "stage active" : "stage"}
          >
            <span className="stage-number">03</span>
            <div>
              <h3>Try a challenge</h3>
              <p>
                Bring it together. Put your thinking into practice, break down a
                problem, and take a meaningful next step.
              </p>
            </div>
          </article>
        </div>
        <div className="journey-progress" aria-hidden="true">
          <span></span>
        </div>
      </div>
    </section>
  );
}
