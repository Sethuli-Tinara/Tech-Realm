import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

export function mountScrollStory(reduce, onHouseStage) {
  let lastStage;
  const media = gsap.matchMedia();
  const hero = document.querySelector(".reference-hero");
  const tokens = [...document.querySelectorAll(".career-token")];
  const state = {
    hero: 0,
    house: reduce.matches ? 1 : 0,
    heroScene: null,
    houseScene: null,
  };
  const setHero = (p) => {
    state.hero = p;
    if (state.heroScene) state.heroScene.progress.value = p;
  };
  const setHouse = (p) => {
    state.house = p;
    if (state.houseScene) state.houseScene.progress.value = p;
    const names = [
      "Foundation",
      "Structure",
      "Walls",
      "Roof",
      "Windows & entrance",
      "Ready for what’s next",
    ];
    const index =
      p < 0.18
        ? 0
        : p < 0.4
          ? 1
          : p < 0.63
            ? 2
            : p < 0.85
              ? 3
              : p < 0.98
                ? 4
                : 5;
    const active = p < 0.34 ? 0 : p < 0.72 ? 1 : 2;
    const key = index + ":" + active;
    if (key !== lastStage) {
      lastStage = key;
      onHouseStage?.({ phase: names[index], stage: active });
    }
    gsap.set(".journey-progress span", { scaleX: p });
  };
  media.add("(prefers-reduced-motion: no-preference)", () => {
    const context = gsap.context(() => {
      // Each floating loop animates a separate inner surface, leaving scroll
      // transforms on the parent so the two controllers never compete.
      const floats = tokens.map((token, i) =>
        gsap.to(token.querySelector(".token-float"), {
          y: i % 2 ? 7 : -8,
          rotation: i % 2 ? 1.2 : -1.2,
          duration: 3.2 + i * 0.24,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          paused: true,
        }),
      );
      if (tokens.length) {
        const observer = ScrollTrigger.create({
          trigger: ".career-cloud",
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) =>
            floats.forEach((t) => (self.isActive ? t.play() : t.pause())),
        });
        if (observer.isActive) floats.forEach((t) => t.play());
      }
    });
    return () => context.revert();
  });
  media.add(
    "(min-height: 600px) and (prefers-reduced-motion: no-preference)",
    () => {
      hero.classList.add("hero-cinematic");
      const context = gsap.context(() => {
        gsap.set(".hero-content", { x: 0, xPercent: 0 });
        gsap.set(".product-phone-wrap", {
          x: 0,
          xPercent: -50,
          yPercent: -50,
          y: 24,
          scale: 0.88,
          autoAlpha: 0,
          transformPerspective: 1600,
        });
        gsap.set(".product-phone", {
          rotationX: 8,
          rotationY: -10,
          rotationZ: -3,
        });
        gsap.set(".handoff-portal", { autoAlpha: 0, scale: 0.75 });
        const tl = gsap.timeline({
          scrollTrigger: {
            id: "hero-story",
            refreshPriority: 20,
            trigger: hero,
            start: "top top",
            end: () =>
              "+=" +
              Math.round(
                innerWidth > 800
                  ? Math.min(900, Math.max(560, innerHeight * 0.9))
                  : Math.min(680, Math.max(420, innerHeight * 0.78)),
              ),
            pin: true,
            scrub: 0.22,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => setHero(self.progress),
          },
        });
        tl.to(
          ".hero-content",
          { x: 0, y: -28, opacity: 0, duration: 0.18, ease: "power1.inOut" },
          0,
        )
          .to(
            ".hero-scroll-note,.scene-controls",
            { autoAlpha: 0, duration: 0.1 },
            0,
          )
          .to(
            ".hero-art",
            {
              scale: 0.98,
              y: 0,
              opacity: 0.07,
              duration: 0.3,
              ease: "power1.inOut",
            },
            0,
          )
          .to(
            ".hero-orbit",
            { scale: 1.04, opacity: 0, duration: 0.22, ease: "none" },
            0,
          )
          .to(
            ".product-phone-wrap",
            {
              x: 0,
              y: 0,
              xPercent: -50,
              yPercent: -50,
              scale: () =>
                Math.min(
                  1,
                  (innerHeight - 170) /
                    document.querySelector(".product-phone-wrap").offsetHeight,
                  (innerWidth - 40) /
                    document.querySelector(".product-phone-wrap").offsetWidth,
                ),
              autoAlpha: 1,
              duration: 0.24,
              ease: "power1.out",
            },
            0.05,
          )
          .to(
            ".product-phone",
            {
              rotationX: 0,
              rotationY: 0,
              rotationZ: 0,
              duration: 0.24,
              ease: "power1.out",
            },
            0.05,
          )
          .to(".phone-caption", { opacity: 1, duration: 0.1 }, 0.3)
          .to(".phone-caption", { opacity: 0, duration: 0.08 }, 0.7)
          .to(
            ".product-phone",
            {
              rotationX: 8,
              rotationZ: -2,
              scale: 0.97,
              duration: 0.18,
              ease: "power1.inOut",
            },
            0.78,
          )
          .to(
            ".product-phone-wrap",
            { y: -18, autoAlpha: 0, duration: 0.18, ease: "power1.inOut" },
            0.8,
          )
          .to(
            ".handoff-portal",
            { autoAlpha: 1, scale: 1, duration: 0.18, ease: "power1.inOut" },
            0.82,
          );
        tokens.forEach((token, i) => {
          const centerX = () =>
            hero.clientWidth / 2 - token.offsetLeft - token.offsetWidth / 2;
          const lane = () =>
            innerWidth > 800
              ? 150 + token.offsetWidth / 2 + 24
              : Math.min(innerWidth * 0.15, 65);
          const row = () =>
            hero.clientHeight * 0.39 +
            Math.floor(i / 2) * (innerWidth > 800 ? 68 : 58) -
            token.offsetTop -
            token.offsetHeight / 2;
          tl.fromTo(
            token,
            {
              x: 0,
              y: 0,
              scale: 1,
              autoAlpha: 1,
              rotation: [-10, 10, 8, -8, -6][i],
              rotationY: 0,
            },
            {
              x: () => centerX() + (i % 2 ? 1 : -1) * lane(),
              y: row,
              rotation: 0,
              scale: innerWidth > 800 ? 0.88 : 0.8,
              duration: 0.18,
              ease: "power1.inOut",
            },
            0.04 + i * 0.012,
          ).to(
            token,
            {
              x: centerX,
              y: () =>
                hero.clientHeight * 0.56 -
                token.offsetTop -
                token.offsetHeight / 2,
              scale: 0.25,
              rotationY: i % 2 ? 25 : -25,
              autoAlpha: 0,
              duration: 0.15,
              ease: "power1.inOut",
            },
            0.23 + i * 0.012,
          );
        });
      });
      return () => {
        context.revert();
        hero.classList.remove("hero-cinematic");
        setHero(0);
      };
    },
  );
  media.add(
    "(max-height: 599px) and (prefers-reduced-motion: no-preference)",
    () => {
      const context = gsap.context(() => {
        gsap.fromTo(
          ".product-phone",
          { y: 80, rotationX: 18, rotationY: -22, rotationZ: -9, scale: 0.86 },
          {
            y: -20,
            rotationX: 0,
            rotationY: 0,
            rotationZ: 0,
            scale: 1,
            ease: "power1.inOut",
            scrollTrigger: {
              trigger: ".product-phone-wrap",
              start: "top 100%",
              end: "center 45%",
              scrub: 0.22,
            },
          },
        );
      });
      return () => context.revert();
    },
  );
  // Build these triggers before lazy WebGL initialization. Reserved canvas space
  // and early pin creation keep section anchors and document height stable.
  media.add("(prefers-reduced-motion: no-preference)", () => {
    const panel = document.querySelector(".journey-pin");
    panel.classList.add("journey-pinned");
    const driver = { value: 0 };
    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        onUpdate: () => setHouse(driver.value),
        scrollTrigger: {
          id: "house-build",
          refreshPriority: 10,
          trigger: panel,
          start: "top 74px",
          end: () => "+=" + Math.max(1900, innerHeight * 2.8),
          pin: true,
          scrub: 0.55,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      // Construction finishes before the pin ends. The final fifth of the scroll
      // holds the complete house in the same place, including its entrance steps.
      timeline
        .to(driver, { value: 1, duration: 0.8, ease: "none" })
        .to(driver, { value: 1, duration: 0.2, ease: "none" });
    });
    return () => {
      context.revert();
      panel.classList.remove("journey-pinned");
    };
  });
  // Animate contents, not section containers: fixed pin geometry remains stable.
  media.add("(prefers-reduced-motion: no-preference)", () => {
    const context = gsap.context(() => {
      gsap.utils.toArray(".chapter-content").forEach((content) => {
        gsap.fromTo(
          content,
          {
            y: () => (innerWidth > 800 ? 80 : 42),
            scale: () => (innerWidth > 800 ? 0.975 : 0.99),
            clipPath: "inset(70px 0 0 0 round 28px)",
          },
          {
            y: 0,
            scale: 1,
            clipPath: "inset(0px 0 0 0 round 0px)",
            ease: "power1.out",
            scrollTrigger: {
              trigger: content.parentElement,
              start: "top 95%",
              end: "top 38%",
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          },
        );
      });
      gsap.fromTo(
        ".journey-art",
        {
          y: 80,
          scale: 0.76,
          rotationX: -18,
          rotationZ: -4,
          transformPerspective: 1200,
        },
        {
          y: 0,
          scale: 1,
          rotationX: 0,
          rotationZ: 0,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".journey",
            start: "top bottom",
            end: "top 74px",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        },
      );
      gsap.fromTo(
        ".journey-pin>h2,.journey-pin>.eyebrow",
        { y: 35, opacity: 0.5 },
        {
          y: 0,
          opacity: 1,
          ease: "power1.out",
          scrollTrigger: {
            trigger: ".journey",
            start: "top 85%",
            end: "top 100px",
            scrub: 0.6,
          },
        },
      );
    });
    return () => context.revert();
  });
  media.add("(prefers-reduced-motion: reduce)", () => {
    setHero(0);
    setHouse(1);
    if (state.houseScene) state.houseScene.render();
    return () => {};
  });
  // Timeline pins must finish reserving space before downstream trigger positions.
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  return {
    connect(type, scene) {
      if (type === "hero") {
        state.heroScene = scene;
        scene.progress.value = state.hero;
      } else {
        state.houseScene = scene;
        scene.progress.value = state.house;
      }
      scene.render();
    },
    sectionTop(id) {
      const section = document.querySelector("#" + id);
      if (!section) return null;
      if (id === "top") return 0;
      if (id === "how-it-works") {
        const pin = ScrollTrigger.getById("house-build");
        if (pin) return Math.max(0, pin.start);
      }
      if (
        section.closest(".chapter-content") &&
        section.tagName !== "SECTION"
      ) {
        let top = 0,
          node = section;
        while (node) {
          top += node.offsetTop;
          node = node.offsetParent;
        }
        return Math.max(0, top - 84);
      }
      return Math.max(
        0,
        section.getBoundingClientRect().top + window.scrollY - 84,
      );
    },
    dispose() {
      media.revert();
      state.heroScene = null;
      state.houseScene = null;
    },
  };
}
