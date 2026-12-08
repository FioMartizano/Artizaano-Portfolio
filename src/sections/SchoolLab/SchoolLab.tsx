import { useRef } from "react";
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
    slug: "loan-system",
    name: "Loan System Calculation",
    description: "A calculator for working out loan payments.",
  },
  {
    slug: "daily-quests",
    name: "Daily Quests",
    description: "A tracker for everyday tasks, framed as quests.",
  },
  {
    slug: "film-review",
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
    description: "Add a short description of this project.",
  },
  {
    slug: "inventory-app",
    name: "Inventory App",
    description: "An app for keeping track of items in stock.",
  },
];

// Each row is one rounded box split in two
const rows = Array.from({ length: Math.ceil(labProjects.length / 2) }, (_, i) =>
  labProjects.slice(i * 2, i * 2 + 2)
);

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

  useGSAP(
    () => {
      const intro = introRef.current;
      if (!intro) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(Array.from(intro.children), {
          y: 46,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: intro, start: "top 80%", once: true },
        });

        gsap.utils.toArray<HTMLElement>(`.${styles.row}`).forEach((row) => {
          gsap.from(row, {
            y: 60,
            autoAlpha: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: row, start: "top 88%", once: true },
          });
        });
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
        <header className={styles.intro} ref={introRef}>
          <h2>SCHOOL LAB</h2>
          <p>THINGS I BUILT WHILE FIGURING THINGS OUT</p>
        </header>

        <div className={styles.body}>
          <p className={styles.sectionLabel}>02 SCHOOL LAB</p>
          <h3 className={styles.heading}>PROJECTS</h3>

          <div className={styles.grid}>
            {rows.map((row) => (
              <div className={styles.row} key={row[0].slug}>
                {row.map((project) => (
                  <LabCard key={project.slug} project={project} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default SchoolLab;