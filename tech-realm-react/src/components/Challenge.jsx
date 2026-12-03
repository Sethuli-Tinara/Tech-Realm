export default function Challenge() {
  return (
    <section className="challenge light section" id="challenge">
      <div className="chapter-content">
        <p className="eyebrow">THE CHALLENGE</p>
        <div className="challenge-grid">
          <h2 className="reveal">
            Interested in tech. <br />
            <span className="muted">
              Unsure where <br />
              to start?
            </span>
          </h2>
          <div className="challenge-right">
            <p className="lead">You don’t need to have it all figured out.</p>
            <p>
              With so many roles and skills to choose from, it can be hard to
              decide what to learn first. Tech Realm helps you explore careers
              that match your interests and gives you a practical way to take
              your next step.
            </p>
            <div
              className="direction-deck"
              aria-label="From curiosity to direction"
            >
              <div className="direction-card">
                <span>01 / THE SPARK</span>
                <strong>Curiosity.</strong>
                <p>What draws you in?</p>
                <i aria-hidden="true">✳</i>
              </div>
              <div className="direction-card">
                <span>02 / THE DISCOVERY</span>
                <strong>Exploration.</strong>
                <p>Find what feels like you.</p>
                <i aria-hidden="true">↗</i>
              </div>
              <div className="direction-card">
                <span>03 / THE NEXT CHAPTER</span>
                <strong>Direction.</strong>
                <p>A place to begin.</p>
                <i aria-hidden="true">↗</i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
