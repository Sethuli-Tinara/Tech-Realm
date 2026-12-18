import { useCallback, useRef, useState } from "react";
import Header from "./components/Header.jsx";
import ThemeToggle from "./components/ThemeToggle.jsx";
import Hero from "./components/Hero.jsx";
import Journey from "./components/Journey.jsx";
import { PathExplorer } from "./components/Hero.jsx";
import LearningExperience from "./components/LearningExperience.jsx";
import Features from "./components/Features.jsx";
import Partners from "./components/Partners.jsx";
import Team from "./components/Team.jsx";
import Contact from "./components/Contact.jsx";
import Waitlist from "./components/Waitlist.jsx";
import Footer from "./components/Footer.jsx";
import PrivacyDialog from "./components/PrivacyDialog.jsx";
import { useExperienceMotion } from "./hooks/useExperienceMotion.js";
export default function App() {
  const root = useRef(null),
    dialog = useRef(null);
  const [view, setView] = useState(0),
    [ready, setReady] = useState(false),
    [house, setHouse] = useState({ phase: "Foundation", stage: 0 });
  const onHouse = useCallback(
    (value) =>
      setHouse((previous) =>
        previous.phase === value.phase && previous.stage === value.stage
          ? previous
          : value,
      ),
    [],
  );
  const { changeView, navigate } = useExperienceMotion(root, setReady, onHouse);
  const privacy = () => dialog.current?.showModal();
  function anchor(event) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link = event.target.closest('a[href^="#"]');
    if (link && navigate(link.getAttribute("href").slice(1)))
      event.preventDefault();
  }
  return (
    <div ref={root} onClick={anchor}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <ThemeToggle />
      <main id="main">
        <Hero
          view={view}
          sceneReady={ready}
          onViewChange={(index) => {
            setView(index);
            changeView(index);
          }}
        />
        <Journey {...house} />
        <PathExplorer />
        <Features />
        <LearningExperience />
        <Partners />
        <Team />
        <Contact />
        <Waitlist onPrivacy={privacy} />
        <Footer onPrivacy={privacy} />
      </main>
      <PrivacyDialog dialogRef={dialog} />
    </div>
  );
}
