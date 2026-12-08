import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

import { gsap } from "../animations/gsap";
import { projects } from "../data/projects";
import styles from "./PageTransition.module.css";

/* ================================
   PAGE TRANSITION
   Plays when you open a project from Selected Works.

   The route changes instantly, so this overlay is switched on in a layout
   effect (before the browser paints). That way the new page is never seen
   half-ready: you see the violet cover, the project name rises in, then the
   cover closes like an iris and reveals the page.

   While it runs it sets  <html data-transition="running">  so the project
   page knows to hold its own reveal animation until the iris opens.

   It also scrolls to the top, so the project page does not start at the
   scroll position left over from the tall Selected Works section.
================================ */

function PageTransition() {
  const { pathname } = useLocation();

  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const previousPath = useRef(pathname);

  useLayoutEffect(() => {
    // Only react to real route changes (also safe against React strict mode)
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;

    if (!pathname.startsWith("/projects/")) return;

    window.scrollTo(0, 0);

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduceMotion) return;

    const root = rootRef.current;
    const panel = panelRef.current;
    const bloom = bloomRef.current;
    const label = labelRef.current;
    const title = titleRef.current;
    if (!root || !panel || !bloom || !label || !title) return;

    const slug = pathname.split("/")[2];
    const index = projects.findIndex((p) => p.slug === slug);
    const project = projects[index];

    label.textContent = project
      ? `${project.number} / ${String(projects.length).padStart(2, "0")}`
      : "PROJECT";
    title.textContent = project?.name ?? "";

    const html = document.documentElement;
    html.dataset.transition = "running";

    const ctx = gsap.context(() => {
      // Start fully covered, before the first paint
      gsap.set(root, { autoAlpha: 1 });
      gsap.set(panel, { clipPath: "circle(150% at 50% 50%)" });
      gsap.set(bloom, { scale: 0.5, autoAlpha: 1 });
      gsap.set([label, title], { y: 50, autoAlpha: 0 });

      gsap
        .timeline({
          onComplete: () => {
            gsap.set(root, { autoAlpha: 0 });
            delete html.dataset.transition;
          },
        })
        // the violet bloom swells behind the title
        .to(bloom, { scale: 2.4, duration: 0.7, ease: "power2.out" }, 0)
        // label and project name rise in
        .to(
          [label, title],
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.4,
            ease: "power3.out",
            stagger: 0.06,
          },
          0
        )
        // and lift away
        .to(
          [label, title],
          {
            y: -40,
            autoAlpha: 0,
            duration: 0.25,
            ease: "power2.in",
            stagger: 0.03,
          },
          0.5
        )
        // the cover closes like an iris and reveals the page
        .to(
          panel,
          {
            clipPath: "circle(0% at 50% 50%)",
            duration: 0.65,
            ease: "power3.inOut",
          },
          0.65
        );
    }, rootRef);

    return () => {
      ctx.revert();
      delete html.dataset.transition;
    };
  }, [pathname]);

  return (
    <div className={styles.root} ref={rootRef} aria-hidden="true">
      <div className={styles.panel} ref={panelRef}>
        <div className={styles.bloom} ref={bloomRef} />
        <div className={styles.content}>
          <span className={styles.label} ref={labelRef} />
          <h2 className={styles.title} ref={titleRef} />
        </div>
      </div>
    </div>
  );
}

export default PageTransition;