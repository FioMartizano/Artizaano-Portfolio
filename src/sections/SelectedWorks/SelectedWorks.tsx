import { useRef } from "react";
import { Link } from "react-router-dom";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useGSAP, gsap } from "../../animations/gsap";
import OrbitVisual from "../../components/OrbitVisual/OrbitVisual";
import { projects } from "../../data/projects";
import styles from "./SelectedWorks.module.css";

gsap.registerPlugin(ScrollTrigger);

function SelectedWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const heading = headingRef.current;
      const viewport = viewportRef.current;
      const track = trackRef.current;

      if (!section || !heading || !viewport || !track) return;

      const getTravelDistance = () =>
        Math.max(0, track.scrollWidth - viewport.clientWidth);

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${window.innerHeight * 0.9 + getTravelDistance()}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      timeline.fromTo(
        heading,
        {
          left: "50%",
          top: "50%",
          xPercent: -50,
          yPercent: -50,
          scale: 1,
        },
        {
          left: "4.2vw",
          top: "7vh",
          xPercent: 0,
          yPercent: 0,
          scale: 0.58,
          transformOrigin: "left top",
          duration: 0.3,
          ease: "none",
        },
        0
      );

      timeline
        .to(
          labelRef.current,
          { autoAlpha: 1, y: 0, duration: 0.1, ease: "none" },
          0.3
        )
        .to(track, { autoAlpha: 1, duration: 0.1, ease: "none" }, 0.3)
        .to(
          track,
          {
            x: () => -getTravelDistance(),
            duration: 0.6,
            ease: "none",
          },
          0.4
        );

      return () => {
        timeline.scrollTrigger?.kill();
        timeline.kill();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section className={styles.works} id="works" ref={sectionRef}>
      <div className={styles.horizontalStage}>
        <div className={styles.glowTint} aria-hidden="true" />

        <p className={styles.sectionLabel} ref={labelRef}>
          01 SELECTED WORKS
        </p>

        <h2 className={styles.openingTitle} ref={headingRef}>
          PROJECTS
        </h2>

        <div className={styles.horizontalViewport} ref={viewportRef}>
          <div className={styles.projectTrack} ref={trackRef}>
            {projects.map((project) => (
              <article
                className={styles.projectPanel}
                key={project.slug}
                style={{ "--target-glow": project.tint } as React.CSSProperties}
              >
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
