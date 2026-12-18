import { useState, useRef, useEffect } from "react";
import { careers, conversations } from "../data/content.js";
export default function Features() {
  const [mode, setMode] = useState("explore");
  const [career, setCareer] = useState("frontend");
  const selected = careers[career];
  const [logic, setLogic] = useState({
    running: false,
    completed: false,
    active: -1,
    result: "Sample input: 3, 8, 2, 5",
  });
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  function runLogic() {
    timers.current.forEach(clearTimeout);
    setLogic((s) => ({ ...s, running: true, active: -1 }));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frames = [
      "Start with 3. Current largest: 3.",
      "Compare 8, then 2. Current largest: 8.",
      "Compare 5. Largest number: 8.",
    ];
    timers.current = frames.map((result, index) =>
      setTimeout(
        () =>
          setLogic({
            running: index !== 2,
            completed: index === 2,
            active: index,
            result,
          }),
        reduced ? index * 20 : index * 650,
      ),
    );
  }

  return (
    <section className="features light section" id="features">
      <div className="chapter-content">
        <p className="eyebrow">THE EXPERIENCE</p>
        <h2 className="reveal">
          Meet Sir Aldric.
        </h2>
        <article className="feature feature-aldric">
          <div className="feature-copy">
            <span className="feature-index">YOUR AI CAREER GUIDE</span>
            <h3>
              What would you like to try?
            </h3>
            <p>
              Have a career in mind? Explore it with Sir Aldric. Still deciding?
              Start with what you enjoy and what you’d like to learn.
            </p>
          </div>
          <div className="aldric-demo demo">
            <div className="demo-top">
              <strong>Sir Aldric</strong>
              <span>ILLUSTRATIVE PREVIEW</span>
            </div>
            <p className="demo-greeting">Let’s find your starting point.</p>
            <div
              className="mode-choices"
              role="group"
              aria-label="Choose a sample conversation"
            >
              <button
                data-mode="career"
                aria-pressed={mode === "career"}
                onClick={() => setMode("career")}
              >
                I have a career in mind
              </button>
              <button
                data-mode="explore"
                aria-pressed={mode === "explore"}
                onClick={() => setMode("explore")}
              >
                I’m still exploring
              </button>
            </div>
            <div id="conversation" key={mode} aria-live="polite">
              <p className="bubble user-message">{conversations[mode][0]}</p>
              <p className="bubble assistant-message">
                {conversations[mode][1]}
              </p>
            </div>
            <div className="demo-input">
              A little curiosity goes a long way.
            </div>
          </div>
        </article>
        <article className="feature feature-careers">
          <div className="career-demo demo">
            <div className="demo-top">
              <strong>Possible directions</strong>
              <span>ILLUSTRATIVE PREVIEW</span>
            </div>
            <div
              className="career-tabs"
              role="group"
              aria-label="Explore example careers"
            >
              <button
                data-career="frontend"
                aria-pressed={career === "frontend"}
                onClick={() => setCareer("frontend")}
              >
                Frontend
              </button>
              <button
                data-career="data"
                aria-pressed={career === "data"}
                onClick={() => setCareer("data")}
              >
                Data
              </button>
              <button
                data-career="quality"
                aria-pressed={career === "quality"}
                onClick={() => setCareer("quality")}
              >
                Quality
              </button>
            </div>
            <div id="career-details" key={career} aria-live="polite">
              <span className="mini-label">SAMPLE ROADMAP</span>
              <h4>{selected.title}</h4>
              <p>{selected.why}</p>
              <dl>
                <div>
                  <dt>Explore</dt>
                  <dd>{selected.skills}</dd>
                </div>
                <div>
                  <dt>Try it</dt>
                  <dd>{selected.activity}</dd>
                </div>
              </dl>
            </div>
          </div>
          <div className="feature-copy">
            <span className="feature-index">POSSIBILITIES, WITH CONTEXT</span>
            <h3>
              A path that starts
              <br />
              with you.
            </h3>
            <p>
              See why each suggested role might suit you, what to learn first,
              and a small activity you can try.
            </p>
          </div>
        </article>
        <article className="feature feature-pdl" id="logic-lab">
          <div className="feature-copy">
            <span className="feature-index">
              PROBLEM-SOLVING THROUGH PRACTICE
            </span>
            <h3>
              Think it through.
              <br />
              Then try it out.
            </h3>
            <p>
              Work through PDL challenges that help you break problems into
              steps, test your logic, and improve your solutions.
            </p>
          </div>
          <div className="pdl-demo demo">
            <div className="demo-top">
              <strong>The logic lab</strong>
              <span>ILLUSTRATIVE PREVIEW</span>
            </div>
            <h4>Trace the algorithm.</h4>
            <p className="pdl-question">
              How would you find the largest number in a list?
            </p>
            <pre className="sample-code"><code>{"scores = [3, 8, 2, 5]\nbest = scores[0]\nfor score in scores[1:]:\n    if score > best:\n        best = score"}</code></pre>
            <ol className="logic-steps">
              <li className={logic.active === 0 ? "testing" : ""}>
                <span>1</span>Keep the first number as your largest.
              </li>
              <li className={logic.active === 1 ? "testing" : ""}>
                <span>2</span>Compare each remaining number.
              </li>
              <li className={logic.active === 2 ? "testing" : ""}>
                <span>3</span>Replace your largest if a number is bigger.
              </li>
            </ol>
            <button
              className="button dark-button"
              id="test-logic"
              onClick={runLogic}
              disabled={logic.running}
            >
              {logic.running
                ? "Testing the sample…"
                : logic.completed
                  ? "Test again"
                  : "Test this logic"}
            </button>
            <p id="logic-result" className="logic-result" role="status">
              {logic.result}
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
