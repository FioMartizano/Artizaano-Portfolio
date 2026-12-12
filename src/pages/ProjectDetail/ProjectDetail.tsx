import { useLayoutEffect, useRef } from "react";
import { Link, Navigate, useParams } from "react-router-dom";

import { useGSAP, gsap } from "../../animations/gsap";
import { useCursorLight } from "../../animations/useCursorLight";
import OrbitVisual from "../../components/OrbitVisual/OrbitVisual";
import computerAidLogo from "../../assets/images/projects/computer_aid.png";
import gearedUpLogo from "../../assets/images/projects/geared_up.png";
import sdLogo from "../../assets/images/projects/SD_GreenBg.svg";
import { getProject, projects, RESTORE_KEY } from "../../data/projects";
import type { CSSProperties } from "react";

import light from "../../styles/lightField.module.css";
import styles from "./ProjectDetail.module.css";

const total = String(projects.length).padStart(2, "0");

/* The page transition cover starts opening at 0.65s, so the page holds its
   own reveal until then. Keep in sync with PageTransition.tsx. */
const TRANSITION_REVEAL_DELAY = 0.7;

const rememberSpot = (index: number) => {
  try {
    sessionStorage.setItem(RESTORE_KEY, String(index));
  } catch {
    // sessionStorage may be unavailable; navigation still works.
  }
};

function Placeholder({ children }: { children: string }) {
  return <p className={styles.placeholder}>{children}</p>;
}

function ProjectPage({ project }: { project: (typeof projects)[number] }) {
  const pageRef = useRef<HTMLElement>(null);
  const cursorLight = useCursorLight();

  const index = projects.findIndex((item) => item.slug === project.slug);
  const next = projects[(index + 1) % projects.length];

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // If the page transition cover is playing, wait for it to open.
        // On a direct visit (no cover) the page reveals straight away.
        const delay =
          document.documentElement.dataset.transition === "running"
            ? TRANSITION_REVEAL_DELAY
            : 0;

        gsap.from("[data-reveal]", {
          autoAlpha: 0,
          y: 28,
          duration: 0.9,
          stagger: 0.08,
          delay,
          ease: "power3.out",
          clearProps: "transform,opacity,visibility",
        });

        gsap.from(`.${styles.orbit}`, {
          autoAlpha: 0,
          scale: 0.85,
          duration: 1.2,
          ease: "power3.out",
          delay: delay + 0.15,
          clearProps: "transform,opacity,visibility",
        });
      });

      return () => mm.revert();
    },
    { scope: pageRef }
  );

  return (
    <main
      className={`${styles.page} ${light.lightField}`}
      ref={pageRef}
      style={{ "--target-glow": project.tint } as CSSProperties}
      {...cursorLight}
    >
      <div className={styles.glowTint} aria-hidden="true" />

      <header className={styles.topBar} data-reveal>
        <Link
          className={styles.back}
          to="/"
          onClick={() => rememberSpot(index)}
        >
          <span aria-hidden="true">←</span> SELECTED WORKS
        </Link>
        <span className={styles.count}>
          {project.number} — {total}
        </span>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.kicker} data-reveal>
            {project.type}
          </p>
          <h1 className={styles.title} data-reveal>
            {project.name}
          </h1>
          <p className={styles.lead} data-reveal>
            {project.description}
          </p>
        </div>

        <div
          className={styles.orbit}
          role="img"
          aria-label={`${project.name} visual`}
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
        </div>
      </section>

      <dl className={styles.facts} data-reveal>
        <div>
          <dt>ROLE</dt>
          <dd>{project.role}</dd>
        </div>
        <div>
          <dt>STACK</dt>
          <dd>{project.stack}</dd>
        </div>
        <div>
          <dt>TYPE</dt>
          <dd>{project.type}</dd>
        </div>
        <div>
          <dt>YEAR</dt>
          <dd>{project.year}</dd>
        </div>
      </dl>

      <section className={styles.block} data-reveal>
        <h2>OVERVIEW</h2>
        {project.overview ? (
          <p className={styles.copy}>{project.overview}</p>
        ) : (
          <Placeholder>OVERVIEW TO BE ADDED</Placeholder>
        )}
      </section>

      <section className={styles.block} data-reveal>
        <h2>HIGHLIGHTS</h2>
        {project.highlights.length > 0 ? (
          <ul className={styles.list}>
            {project.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          <Placeholder>HIGHLIGHTS TO BE ADDED</Placeholder>
        )}
      </section>

      <section className={styles.block} data-reveal>
        <h2>LINKS</h2>
        {project.links.length > 0 ? (
          <ul className={styles.links}>
            {project.links.map((link) => (
              <li key={link.href}>
                <a href={link.href} target="_blank" rel="noreferrer">
                  {link.label} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <Placeholder>LINKS TO BE ADDED</Placeholder>
        )}
      </section>

      <footer className={styles.next} data-reveal>
        <span>NEXT PROJECT</span>
        <Link
          to={`/projects/${next.slug}`}
          onClick={() => rememberSpot((index + 1) % projects.length)}
        >
          {next.name} <span aria-hidden="true">→</span>
        </Link>
      </footer>
    </main>
  );
}

function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>();
  const project = slug ? getProject(slug) : undefined;

  if (!project) return <Navigate to="/" replace />;

  return <ProjectPage key={project.slug} project={project} />;
}

export default ProjectDetail;