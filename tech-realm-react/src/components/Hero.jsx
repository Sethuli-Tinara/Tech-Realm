import ThemeToggle from "./ThemeToggle.jsx";
import { useState } from "react";
import { modules, interests } from "../data/content.js";

export default function Hero({ view, onViewChange, sceneReady }) {
  return (
    <section id="top" aria-labelledby="headline">
      <div className="viewport">
        <div className="architecture" aria-hidden="true">
          <picture>
            <source media="(max-width: 800px)" srcSet="/assets/gateway-small.jpg" />
            <img src="/assets/gateway.jpg" fetchPriority="high" width="1586" height="992" alt="" />
          </picture>
        </div>
        <div className="headline">
          <h1 id="headline">Find your path in tech.{" "}<span>Build the skills to follow it.</span></h1>
          <p>Discover your future in technology with personalized AI career guidance and hands-on learning.</p>
          <div className="actions">
            <a className="button" href="#waitlist">Join the Waitlist</a>
            <a className="button secondary" href="#how-it-works">See How It Works</a>
          </div>
        </div>
        <ThemeToggle />
        <div className="views" role="group" aria-label="Architectural scene viewpoint">
          {["Overview","Pathways","Destination"].map((name,i) =>
            <button key={name} disabled={!sceneReady} aria-pressed={view===i}
              onClick={() => onViewChange(i)}>{name}</button>)}
        </div>
      </div>
    </section>
  );
}

export function PathExplorer() {
  const [key, choose] = useState("frontend");
  const [name, description, skills] = interests[key];
  return (
    <section className="section paths" id="challenge">
      <div className="chapter-content">
        <p className="eyebrow">Career discovery</p>
        <h2>Where could your interests lead?</h2>
        <div className="path-grid">
          <div role="group" aria-label="Explore technology modules">
            {modules.map(m => <button key={m.key} aria-pressed={key===m.key}
              onClick={()=>choose(m.key)}>{m.label}</button>)}
          </div>
          <div className="path-result" aria-live="polite">
            <div key={key}>
              <h3 id="interest-title">{name}</h3>
              <p id="interest-description">{description}</p>
              <p id="interest-skills">{skills}</p>
              <a href="#features">Explore the experience</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
