import { useState } from "react";
import { experienceContent } from "../data/content.js";
export default function LearningExperience() {
  const [mode, setMode] = useState("story");
  const content = experienceContent[mode];
  return (
    <section className="learning-experience light section" id="experience">
      <div className="chapter-content">
        <p className="eyebrow">CHOOSE YOUR EXPERIENCE</p>
        <h2>
          One destination.
          <br />
          <span className="muted">Two ways to get there.</span>
        </h2>
        <p className="experience-intro">
          Choose how you want to learn. Step into a story game or build your
          thinking through PDL challenges.
        </p>
        <div
          className="experience-options"
          role="group"
          aria-label="Choose a learning experience"
        >
          <button
            className="experience-option"
            data-experience="story"
            aria-pressed={mode === "story"}
            onClick={() => setMode("story")}
          >
            <span className="experience-art story-art" aria-hidden="true">
              <img
                src="/assets/brand/pathways.svg"
                alt=""
                width="1000"
                height="840"
                loading="lazy"
              />
            </span>
            <span className="experience-label">EXPLORE THROUGH A STORY</span>
            <strong>Story Game</strong>
            <span className="experience-copy">
              Enter the realm. Learn as your story unfolds.
            </span>
            <span className="experience-select" aria-hidden="true">
              {mode === "story" ? "Selected " : "Choose Story Game "}
              <i>↗</i>
            </span>
          </button>
          <button
            className="experience-option"
            data-experience="pdl"
            aria-pressed={mode === "pdl"}
            onClick={() => setMode("pdl")}
          >
            <span className="experience-art logic-art" aria-hidden="true">
              <span>THINK</span>
              <b>→</b>
              <span>TRY</span>
              <b>→</b>
              <span>LEARN</span>
            </span>
            <span className="experience-label">LEARN THROUGH CHALLENGES</span>
            <strong>PDL</strong>
            <span className="experience-copy">
              Break down a problem. Test your logic. Find a solution.
            </span>
            <span className="experience-select" aria-hidden="true">
              {mode === "pdl" ? "Selected " : "Choose PDL "}
              <i>↗</i>
            </span>
          </button>
        </div>
        <div className="experience-detail" aria-live="polite">
          <div>
            <span className="mini-label" id="experience-kicker">
              {content[0]}
            </span>
            <h3 id="experience-title">{content[1]}</h3>
            <p id="experience-description">{content[2]}</p>
          </div>
          <a className="button primary" id="experience-link" href={content[3]}>
            {content[4]}
          </a>
        </div>
      </div>
    </section>
  );
}
