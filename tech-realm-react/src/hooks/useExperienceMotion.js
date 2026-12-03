import { useCallback, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { mountScrollStory } from "../motion/scroll-story.js";
import { navigateChapter } from "../transitions.js";
import { mountSmoothScroll, setSmoothScroll } from "../motion/smooth-scroll.js";
import { mountReveal } from "../motion/reveal.js";
export function useExperienceMotion(rootRef, onReady, onHouseStage) {
  const story = useRef(null),
    heroScene = useRef(null);
  useLayoutEffect(() => {
    const root = rootRef.current,
      reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false,
      modulePromise;
    const scenes = [],
      loaded = new WeakSet(),
      removers = [];
    const media = gsap.matchMedia();
    const context = gsap.context(() => {
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".hero .mask>span", {
          yPercent: 110,
          duration: 1.15,
          stagger: 0.13,
          ease: "power3.out",
        });
        gsap.from(".entrance", {
          opacity: 0,
          y: 14,
          stagger: 0.09,
          duration: 0.8,
          delay: 0.3,
          ease: "power3.out",
        });
        gsap.from(".direction-card", {
          y: 55,
          rotationX: 12,
          opacity: 0,
          stagger: 0.14,
          duration: 1,
          scrollTrigger: {
            trigger: ".direction-deck",
            start: "top 88%",
            once: true,
          },
        });
      });
    }, root);
    const controller = mountScrollStory(reduce, (value) => {
      if (!disposed) onHouseStage(value);
    });
    story.current = controller;
    const smooth = mountSmoothScroll();
    setSmoothScroll(smooth);
    const unreveal = mountReveal();
    async function loadScene(host) {
      if (!host || disposed || loaded.has(host)) return;
      loaded.add(host);
      try {
        modulePromise ??= import("../motion/scene.js");
        const { createArchitecture } = await modulePromise;
        if (disposed || !host.isConnected) return;
        const scene = createArchitecture(host, reduce);
        scenes.push(scene);
        if (host.dataset.scene === "hero") {
          heroScene.current = scene;
          controller.connect("hero", scene);
          onReady(true);
        } else if (host.dataset.scene === "journey")
          controller.connect("journey", scene);
        else
          media.add("(prefers-reduced-motion: no-preference)", () => {
            const tween = gsap.to(scene.progress, {
              value: 1,
              ease: "none",
              scrollTrigger: {
                trigger: ".waitlist",
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            });
            return () => {
              tween.scrollTrigger?.kill();
              tween.kill();
            };
          });
      } catch (error) {
        if (!disposed) {
          host.classList.add("fallback");
          console.warn("3D unavailable; static artwork retained.", error);
        }
      }
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) void loadScene(entry.target);
      },
      { rootMargin: "300px" },
    );
    root.querySelectorAll(".scene").forEach((host) => observer.observe(host));
    void loadScene(root.querySelector(".hero-art"));
    media.add(
      "(min-width: 801px) and (prefers-reduced-motion: no-preference)",
      () => {
        root.querySelectorAll(".feature").forEach((el) =>
          gsap.fromTo(
            el.querySelector(".demo"),
            { y: 55 },
            {
              y: -35,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            },
          ),
        );
        root.querySelectorAll(".team-card").forEach((el) =>
          gsap.fromTo(
            el.querySelector(".team-photo"),
            { y: 25 },
            {
              y: -20,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            },
          ),
        );
      },
    );
    root.querySelectorAll(".team-card,.demo").forEach((el) => {
      const move = (event) => {
        if (reduce.matches || event.pointerType !== "mouse") return;
        const r = el.getBoundingClientRect();
        gsap.to(el, {
          rotateY: ((event.clientX - r.left) / r.width - 0.5) * 5,
          rotateX: -((event.clientY - r.top) / r.height - 0.5) * 4,
          transformPerspective: 1200,
          duration: 0.45,
          overwrite: "auto",
        });
      };
      const reset = () =>
        gsap.to(el, {
          rotateX: 0,
          rotateY: 0,
          duration: 0.6,
          overwrite: "auto",
        });
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", reset);
      removers.push(() => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", reset);
        gsap.killTweensOf(el);
      });
    });
    return () => {
      disposed = true;
      observer.disconnect();
      removers.forEach((remove) => remove());
      if (heroScene.current?.view) gsap.killTweensOf(heroScene.current.view);
      heroScene.current = null;
      unreveal();
      smooth.dispose();
      setSmoothScroll(null);
      controller.dispose();
      story.current = null;
      media.revert();
      context.revert();
      scenes.forEach((scene) => scene.dispose());
    };
  }, [rootRef, onReady, onHouseStage]);
  const changeView = useCallback((index) => {
    const scene = heroScene.current;
    if (scene)
      gsap.to(scene.view, {
        value: index,
        duration: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 0
          : 1,
        ease: "power2.inOut",
        overwrite: true,
        onUpdate: scene.render,
      });
  }, []);
  const navigate = useCallback((id) => {
    const top = story.current?.sectionTop(id);
    if (top == null) return false;
    history.replaceState(null, "", "#" + id);
    navigateChapter(top);
    return true;
  }, []);
  return { changeView, navigate };
}
