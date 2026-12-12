import { useRef } from "react";
import { Link } from "react-router-dom";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useGSAP, gsap } from "../../animations/gsap";
import OrbitVisual from "../../components/OrbitVisual/OrbitVisual";
import { projects } from "../../data/projects";
import computerAidLogo from "../../assets/images/projects/computer_aid.png";
import gearedUpLogo from "../../assets/images/projects/geared_up.png";
import sdLogo from "../../assets/images/projects/SD_GreenBg.svg";
import styles from "./SelectedWorks.module.css";


gsap.registerPlugin(ScrollTrigger);

function SelectedWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const verticalFillRef = useRef<HTMLDivElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const viewport = viewportRef.current;
      const track = trackRef.current;

      if (!section || !viewport || !track) return;

      const getTravelDistance = () =>
        Math.max(0, track.scrollWidth - viewport.clientWidth);

      // How much scrolling the pin takes. Below 1 = the horizontal scroll
      // moves faster than your scrolling, so the section is shorter.
      const PIN_SPEED = 0.85;
      const getPinLength = () => getTravelDistance() * PIN_SPEED;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Show the track and label straight away. They used to fade in as the
        // first part of the pin, which was a stretch of empty black scroll.
        gsap.set(track, { autoAlpha: 1 });
        gsap.set(labelRef.current, { autoAlpha: 1 });

        // The main horizontal scroll timeline. The pin is no longer than the
        // horizontal travel, so there is no slack at either end.
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${getPinLength()}`,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        timeline
          // Main track scroll starts immediately
          .to(
            track,
            {
              x: () => -getTravelDistance(),
              duration: 1,
              ease: "none",
            },
            0
          )
          // Vertical progress fill
          .to(
            verticalFillRef.current,
            {
              scaleY: 1,
              ease: "none",
              duration: 1,
            },
            0
          );

        if (bloomRef.current) {
          timeline.fromTo(
            bloomRef.current,
            { scale: 1.4, autoAlpha: 1 },
            { scale: 3, autoAlpha: 0, duration: 0.2, ease: "power2.out" },
            0
          );
        }

        // Parallax & stagger
        const panels = gsap.utils.toArray<HTMLElement>(`.${styles.projectPanel}`);

        panels.forEach((panel, panelIndex) => {
          const info = panel.querySelector<HTMLElement>(`.${styles.projectInfo}`);
          const orbit = panel.querySelector<HTMLElement>(`.${styles.orbitLink}`);
          const bgNumber = panel.querySelector<HTMLElement>(`.${styles.bgNumber}`);

          if (!info || !orbit) return;

          if (panelIndex === 0) {
            // FIRST PROJECT: it is already in place when the pin starts, so
            // it plays its entrance as the section scrolls up into view
            // (no scroll needed, no empty black screen first).
            const lines = Array.from(info.children);

            // Animate the visual INSIDE the link, not the link itself: the
            // scroll exit below already controls the link, and two tweens on
            // the same element would fight (the orbit stayed invisible).
            const visual = orbit.firstElementChild ?? orbit;

            gsap.set(lines, { y: 46, autoAlpha: 0 });
            gsap.set(visual, {
              xPercent: -35,
              scale: 0.55,
              rotation: -35,
              autoAlpha: 0,
            });

            const intro = gsap
              .timeline({ paused: true })
              .to(
                lines,
                {
                  y: 0,
                  autoAlpha: 1,
                  duration: 0.8,
                  stagger: 0.1,
                  ease: "power3.out",
                },
                0
              )
              .to(
                visual,
                {
                  xPercent: 0,
                  scale: 1,
                  rotation: 0,
                  autoAlpha: 1,
                  duration: 1.1,
                  ease: "power3.out",
                },
                0.1
              );

            ScrollTrigger.create({
              trigger: section,
              start: "top 85%",
              end: "max",
              once: true,
              onEnter: () => intro.play(),
            });
          } else {
            // OTHER PROJECTS: entrance is tied to the horizontal scroll

            // Text block slides in
            gsap.fromTo(
              info,
              { xPercent: 40, autoAlpha: 0 },
              {
                xPercent: 0,
                autoAlpha: 1,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: panel,
                  containerAnimation: timeline,
                  start: "left 85%",
                  end: "center 45%",
                  scrub: true,
                },
              }
            );

            // Each line of text rises in one after another
            gsap.fromTo(
              Array.from(info.children),
              { y: 46, autoAlpha: 0 },
              {
                y: 0,
                autoAlpha: 1,
                stagger: 0.12,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: panel,
                  containerAnimation: timeline,
                  start: "left 80%",
                  end: "center 40%",
                  scrub: true,
                },
              }
            );

            // Orbit enters: grows, spins in and slides over
            gsap.fromTo(
              orbit,
              { xPercent: -35, scale: 0.55, rotation: -35, autoAlpha: 0 },
              {
                xPercent: 0,
                scale: 1,
                rotation: 0,
                autoAlpha: 1,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: panel,
                  containerAnimation: timeline,
                  start: "left 80%",
                  end: "center 40%",
                  scrub: true,
                },
              }
            );
          }

          // Giant number drifts slower than the panel (depth)
          if (bgNumber) {
            gsap.fromTo(
              bgNumber,
              { xPercent: 35, autoAlpha: 0 },
              {
                xPercent: -35,
                autoAlpha: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: panel,
                  containerAnimation: timeline,
                  start: "left 100%",
                  end: "right 0%",
                  scrub: true,
                },
              }
            );
          }

          // Text exit
          gsap.to(info, {
            autoAlpha: 0.15,
            xPercent: -20,
            ease: "power1.in",
            scrollTrigger: {
              trigger: panel,
              containerAnimation: timeline,
              start: "center 30%",
              end: "right 10%",
              scrub: true,
            },
          });

          // Orbit exit: shrinks and slips away the other direction
          gsap.to(orbit, {
            autoAlpha: 0.2,
            xPercent: 20,
            scale: 0.8,
            rotation: 25,
            ease: "power1.in",
            scrollTrigger: {
              trigger: panel,
              containerAnimation: timeline,
              start: "center 30%",
              end: "right 10%",
              scrub: true,
            },
          });
        });

        // Background glow expansion: grows over the whole pin
        const glow = section.querySelector(`.${styles.glowTint}`);
        if (glow) {
          gsap.fromTo(
            glow,
            { "--glow-scale": 1.2, autoAlpha: 0.7 },
            {
              "--glow-scale": 4,
              autoAlpha: 1,
              ease: "power1.inOut",
              scrollTrigger: {
                trigger: section,
                start: "top top",
                end: () => `+=${getPinLength()}`,
                scrub: 1,
                invalidateOnRefresh: true,
              },
            }
          );
        }

        requestAnimationFrame(() => ScrollTrigger.refresh());
      });

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section className={styles.works} id="works" ref={sectionRef}>
      <div className={styles.horizontalStage}>
        <div className={styles.glowTint} aria-hidden="true" />
        <div className={styles.entryBloom} ref={bloomRef} aria-hidden="true" />

        <p className={styles.sectionLabel} ref={labelRef}>
          01 SELECTED WORKS
        </p>

        {/* Vertical Progress Tracker */}
        <div className={styles.verticalProgress}>
          <div className={styles.verticalProgressFill} ref={verticalFillRef} />
        </div>

        <div className={styles.horizontalViewport} ref={viewportRef}>
          <div className={styles.projectTrack} ref={trackRef}>
            {projects.map((project) => (
              <article
                className={styles.projectPanel}
                key={project.slug}
                style={{ "--target-glow": project.tint } as React.CSSProperties}
              >
                <span className={styles.bgNumber} aria-hidden="true">
                  {project.number}
                </span>

                <div className={styles.projectInfo}>
                  <span className={styles.projectNumber}>
                    {project.number} / {String(projects.length).padStart(2, "0")}
                  </span>

                  <h3>{project.name}</h3>

                  <p className={styles.projectDescription}>
                    {project.description}
                  </p>

                  <div className={styles.metaGroup}>
                    <span>ROLE</span>
                    <p>{project.role}</p>
                  </div>

                  <div className={styles.metaGroup}>
                    <span>STACK</span>
                    <p>{project.stack}</p>
                  </div>

                  <div className={styles.metaGroup}>
                    <span>TYPE</span>
                    <p>{project.type}</p>
                  </div>

                  <Link
                    className={styles.projectLink}
                    to={`/projects/${project.slug}`}
                  >
                    VIEW PROJECT <span aria-hidden="true">↗</span>
                  </Link>
                </div>

                <Link
                  className={styles.orbitLink}
                  to={`/projects/${project.slug}`}
                  aria-label={`View ${project.name} project`}
                >
                  <OrbitVisual
                    symbol={project.symbol}
                    glow={project.glow}
                    dot={project.dot}
                    logo={
                      project.slug === "computer-aid"
                        ? computerAidLogo
                        : project.slug === "gearedup"
                          ? gearedUpLogo
                          : project.slug === "subdiverse"
                            ? sdLogo
                            : undefined
                    }
                    logoVariant={
                      project.slug === "computer-aid"
                        ? "computerAid"
                        : project.slug === "gearedup"
                          ? "gearedup"
                          : "default"
                    }
                  />
                </Link>

                <span className={styles.panelIndex}>
                  {project.number} — {String(projects.length).padStart(2, "0")}
                </span>
              </article>
            ))}
          </div>
        </div>

        <div className={styles.scrollHint}>
          <span>SCROLL TO EXPLORE</span>
          <span className={styles.progressTrack}>
            <span className={styles.progressLine} />
          </span>
          <span>01 — {String(projects.length).padStart(2, "0")}</span>
        </div>
      </div>
    </section>
  );
}

export default SelectedWorks;