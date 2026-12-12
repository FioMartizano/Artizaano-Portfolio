import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useGSAP, gsap } from "../../animations/gsap";
import styles from "./SchoolLab.module.css";

gsap.registerPlugin(ScrollTrigger);

// Drop screenshots in ./images and name them after the slug (e.g. grocery-app.png)
const images = import.meta.glob<string>("./images/*.{png,jpg,jpeg,webp}", {
  eager: true,
  import: "default",
});

const getImage = (slug: string) =>
  Object.entries(images).find(([path]) =>
    path.startsWith(`./images/${slug}.`)
  )?.[1];

type LabProject = {
  slug: string;
  name: string;
  description: string;
  href?: string;
};

// Edit the descriptions here. Add href to make a card clickable.
const labProjects: LabProject[] = [
  {
    slug: "daily-quests",
    name: "Daily Quests",
    description: "A tracker for everyday tasks, framed as quests.",
  },
  {
    slug: "film-review-form",
    name: "Film Review Form",
    description: "A form for rating and reviewing films.",
  },
  {
    slug: "grocery-app",
    name: "Grocery App",
    description: "An app for keeping track of a grocery list.",
  },
  {
    slug: "filotype",
    name: "Filotype",
    description: "A Filipino-themed typing game",
  },
  {
    slug: "loan-system",
    name: "Loan System Calculator",
    description: "A calculator for working out loan payments.",
  },
  {
    slug: "home-inventory",
    name: "Inventory App",
    description: "An app for keeping track of items in stock.",
  },
];

function LabCard({ project }: { project: LabProject }) {
  const image = getImage(project.slug);

  const content = (
    <>
      <div className={styles.media}>
        {image ? (
          <img src={image} alt={`${project.name} screenshot`} loading="lazy" />
        ) : (
          <span aria-hidden="true">[ IMAGE ]</span>
        )}
      </div>

      <div className={styles.cardText}>
        <h4>{project.name}</h4>
        <p>{project.description}</p>
      </div>
    </>
  );

  return project.href ? (
    <a
      className={styles.card}
      href={project.href}
      target="_blank"
      rel="noreferrer"
    >
      {content}
    </a>
  ) : (
    <article className={styles.card}>{content}</article>
  );
}

function SchoolLab() {
  const sectionRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateArrows = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const maxScroll = track.scrollWidth - track.clientWidth;
    setCanPrev(track.scrollLeft > 4);
    setCanNext(track.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    updateArrows();
    track.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);

    return () => {
      track.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [updateArrows]);

  // Scroll by exactly one card (card width + gap)
  const scrollByCard = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;

    const cards = track.children;
    const first = cards[0] as HTMLElement | undefined;
    const second = cards[1] as HTMLElement | undefined;
    const step =
      first && second
        ? second.offsetLeft - first.offsetLeft
        : first?.offsetWidth ?? track.clientWidth;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    track.scrollBy({
      left: direction * step,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      scrollByCard(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      scrollByCard(-1);
    }
  };

  useGSAP(
    () => {
      const intro = introRef.current;
      const track = trackRef.current;
      if (!intro) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(Array.from(intro.children), {
          y: 46,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: intro, start: "top 85%", once: true },
        });

        if (track) {
          gsap.from(Array.from(track.children), {
            y: 60,
            autoAlpha: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: { trigger: track, start: "top 92%", once: true },
          });
        }
      });

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section className={styles.lab} id="school-lab" ref={sectionRef}>
      <div className={styles.sheet}>
        <div className={styles.body}>
          <header className={styles.intro} ref={introRef}>
            <div className={styles.title}>
              <h2>SCHOOL LAB</h2>
              <p>THINGS I BUILT WHILE FIGURING THINGS OUT</p>
            </div>

            <div className={styles.arrows}>
              <button
                type="button"
                className={styles.arrow}
                onClick={() => scrollByCard(-1)}
                disabled={!canPrev}
                aria-label="Previous projects"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button
                type="button"
                className={styles.arrow}
                onClick={() => scrollByCard(1)}
                disabled={!canNext}
                aria-label="Next projects"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </header>

          <div
            className={styles.track}
            ref={trackRef}
            onKeyDown={handleKeyDown}
            role="region"
            aria-label="School lab projects"
            tabIndex={0}
          >
            {labProjects.map((project) => (
              <LabCard key={project.slug} project={project} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default SchoolLab;