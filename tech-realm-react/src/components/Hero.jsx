import { useState } from "react";
import { modules, interests } from "../data/content.js";
export default function Hero({ view, onViewChange, sceneReady }) {
  const [interest, setInterest] = useState("frontend");
  const example = interests[interest];
  return (
    <section className="hero light reference-hero realm-hero" id="top">
      <div
        className="career-cloud"
        role="group"
        aria-label="Explore technology modules"
      >
        {modules.map((module, i) => (
          <button
            key={module.key}
            className={"career-token token-" + String.fromCharCode(97 + i)}
            data-interest={module.key}
            aria-label={module.label}
            aria-pressed={interest === module.key}
            onClick={() => setInterest(module.key)}
          >
            <span className="token-float">
              <span>{module.short}</span>
              {module.label}
              <i aria-hidden="true">↗</i>
            </span>
          </button>
        ))}
      </div>
      <div className="hero-content">
        <p className="eyebrow entrance">YOUR NEXT CHAPTER STARTS HERE</p>
        <h1>
          <span className="mask">
            <span>Find your path.</span>
          </span>
          <span className="mask">
            <span>Build your future.</span>
          </span>
        </h1>
        <p className="hero-sub entrance">
          Explore what’s possible. Find what’s yours.
        </p>
        <p className="hero-description entrance">
          Explore careers with Sir Aldric, your AI career guide, and build your
          problem-solving skills through hands-on challenges.
        </p>
        <div className="hero-actions entrance">
          <a className="button primary" href="#waitlist">
            Join the Waitlist
          </a>
          <a className="text-link" href="#how-it-works">
            See How It Works
          </a>
        </div>
      </div>
      <div className="hero-scroll-note" aria-hidden="true">
        <span>SCROLL TO EXPLORE</span>
        <i>↓</i>
      </div>
      <div className="handoff-portal" aria-hidden="true">
        <div className="portal-plane"></div>
        <p>Build what comes next.</p>
      </div>
      <div className="product-phone-wrap">
        <div
          className="product-phone"
          aria-label="Illustrative career discovery preview"
        >
          <div className="phone-speaker" aria-hidden="true"></div>
          <div className="phone-top">
            <span className="brand-logo phone-brand">
              <span className="brand-symbol">
                <img
                  src="/assets/brand/tech-realm-mark.png"
                  alt=""
                  aria-hidden="true"
                />
              </span>
              <span>Tech Realm</span>
            </span>
            <span className="phone-preview">PREVIEW</span>
          </div>
          <div className="phone-guide">
            <span className="guide-monogram" aria-hidden="true">
              a.
            </span>
            <div>
              <strong>Meet Sir Aldric</strong>
              <span>Your AI career guide</span>
            </div>
          </div>
          <p className="phone-question">
            What makes
            <br />
            you curious?
          </p>
          <p className="phone-intro">
            Every path starts with a question.
            <br />
            Let’s explore yours.
          </p>
          <div className="interest-preview" aria-live="polite">
            <span>A DIRECTION TO EXPLORE</span>
            <h3 id="interest-title">{example[0]}</h3>
            <p id="interest-description">{example[1]}</p>
            <div id="interest-skills">{example[2]}</div>
          </div>
          <a className="phone-cta" href="#features">
            Explore the experience
          </a>
          <span className="phone-home" aria-hidden="true"></span>
        </div>
        <p className="phone-caption">AN ILLUSTRATIVE LOOK INSIDE TECH REALM</p>
      </div>
      <div className="hero-orbit" aria-hidden="true">
        <i></i>
        <i></i>
        <i></i>
      </div>
      <div
        className="hero-art scene pathway-art"
        data-scene="hero"
        role="img"
        aria-label="A sculptural network of lavender stairways, bridges and open architectural frames"
      >
        <img
          className="pathway-fallback"
          src="/assets/brand/pathways.svg"
          width="1000"
          height="840"
          alt=""
          fetchPriority="high"
        />
      </div>
      <div
        className="scene-controls"
        role="group"
        aria-label="Architectural scene viewpoint"
      >
        <span>EXPLORE THE PATHWAYS</span>
        {["Overview", "Pathways", "Destination"].map((label, index) => (
          <button
            key={label}
            disabled={!sceneReady}
            data-view={index}
            aria-pressed={view === index}
            onClick={() => onViewChange(index)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="hero-foot">
        <span>YOUR NEXT CHAPTER STARTS HERE</span>
        <a href="#challenge" className="scroll-cue">
          Explore the possibilities <span aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  );
}
