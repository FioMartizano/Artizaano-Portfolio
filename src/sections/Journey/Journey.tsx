import { useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useGSAP, gsap } from "../../animations/gsap";
import styles from "./Journey.module.css";

gsap.registerPlugin(ScrollTrigger);

type Entry = {
  year: string;
  title: string;
  place?: string;
  note?: string;
};

type Folder = {
  label: string;
  headline: string;
  bg: string; // folder color
  ink: string; // text color on it
  accent: string; // the timeline line and sparkles
  entries: Entry[];
};

// Edit anything here. Newest entry first in each list.
const folders: Folder[] = [
  {
    label: "EDUCATION",
    headline: "Education.",
    bg: "#f1eee7",
    ink: "#0b0b0d",
    accent: "#6d35f2",
    entries: [
      {
        year: "2027",
        title: "De La Salle University - Dasmariñas",
        place: "BSIT, Major in Web Development",
        note: "College of Information and Computer Studies. Developed websites and applications, and got involved in student organizations, strengthening leadership skills.",
      },
      {
        year: "2023",
        title: "De La Salle University - Dasmariñas",
        place: "Senior High School, Information and Communications Technology",
        note: "Graduated with High Honors.",
      },
      {
        year: "2021",
        title: "De La Salle University - Dasmariñas",
        place: "Junior High School",
        note: "Graduated with High Honors.",
      },
    ],
  },
  {
    label: "EXPERIENCE",
    headline: "Experience.",
    bg: "#c8ff2e",
    ink: "#0b0b0d",
    accent: "#0b0b0d",
    entries: [
      {
        year: "2025",
        title: "DLSU-D United Patriots Football Club, CSO-RSO",
        place: "Secretary General (2023 - 2025)",
        note: "Awarded the CSO Visionary Leadership Award, and served as Co-Project Head and Graphic Designer of GeareDUP!",
      },
      {
        year: "2023",
        title: "Vanguard FC & Bakunawa FC",
        place: "Social Media Manager",
        note: "Photographer and editor.",
      },
    ],
  },
];

function Sparkle() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z" />
    </svg>
  );
}

// How much of the Education folder stays visible above the Experience one
const PEEK = 52;

function Journey() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const stage = stageRef.current;
      if (!root || !stage) return;

      const items = gsap.utils.toArray<HTMLElement>(`.${styles.folder}`);

      // The line draws down a folder and its entries light up one by one
      const buildDraw = (folder: HTMLElement) => {
        const fill = folder.querySelector<HTMLElement>(`.${styles.fill}`);
        const entries = gsap.utils.toArray<HTMLElement>(
          folder.querySelectorAll(`.${styles.entry}`)
        );

        const draw = gsap.timeline({ paused: true });
        if (fill) {
          draw.fromTo(
            fill,
            { scaleY: 0 },
            { scaleY: 1, duration: 0.5 + entries.length * 0.35, ease: "power1.inOut" },
            0
          );
        }
        entries.forEach((entry, n) => {
          draw.from(
            entry,
            { y: 34, autoAlpha: 0, duration: 0.6, ease: "power3.out" },
            0.1 + n * 0.35
          );
          draw.call(() => entry.setAttribute("data-reached", "true"), [], 0.2 + n * 0.35);
        });
        return draw;
      };

      const introHead = () =>
        gsap.from(`.${styles.head} > *`, {
          y: 40,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: `.${styles.head}`, start: "top 85%", once: true },
        });

      const mm = gsap.matchMedia();

      // DESKTOP: the section pins, and the Experience folder slides up over Education
      mm.add("(min-width: 801px) and (prefers-reduced-motion: no-preference)", () => {
        introHead();

        const [education, experience] = items;
        const draws = items.map(buildDraw);
        let experienceShown = false;

        ScrollTrigger.create({
          trigger: stage,
          start: "top 70%",
          once: true,
          onEnter: () => draws[0].play(),
        });

        // Phases (units are relative):
        //   0   to 0.7  Education sits alone so it can be read
        //   0.7 to 1.8  Experience slides up over it
        //   1.8 to 2.6  Experience sits so it can be read
        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${window.innerHeight * 1.7}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        timeline
          .fromTo(
            experience,
            { y: () => window.innerHeight },
            { y: PEEK, ease: "power2.inOut", duration: 1.1 },
            0.7
          )
          // Education only dims and shrinks while the other folder covers it
          .fromTo(
            education,
            { scale: 1, filter: "brightness(1)", transformOrigin: "top center" },
            { scale: 0.95, filter: "brightness(0.8)", duration: 1.1 },
            0.7
          )
          .call(
            () => {
              if (experienceShown) return;
              experienceShown = true;
              draws[1].play();
            },
            [],
            1.2
          )
          // Hold at the end so the Experience list can be read
          .to({}, { duration: 0.8 }, 1.8);
      });

      // PHONES: folders sit one after another, each draws when it comes into view
      mm.add("(max-width: 800px) and (prefers-reduced-motion: no-preference)", () => {
        introHead();

        items.forEach((folder) => {
          const draw = buildDraw(folder);
          ScrollTrigger.create({
            trigger: folder,
            start: "top 75%",
            once: true,
            onEnter: () => draw.play(),
          });
        });
      });

      // NO ANIMATION: show everything lit
      mm.add("(prefers-reduced-motion: reduce)", () => {
        root
          .querySelectorAll<HTMLElement>(`.${styles.entry}`)
          .forEach((entry) => entry.setAttribute("data-reached", "true"));
        root
          .querySelectorAll<HTMLElement>(`.${styles.fill}`)
          .forEach((fill) => (fill.style.transform = "scaleY(1)"));
      });

      return () => {
        mm.revert();
      };
    },
    { scope: rootRef }
  );

  return (
    <div className={styles.journey} ref={rootRef}>
      <div className={styles.stage} ref={stageRef}>
        <div className={styles.head}>
          <p>BACKGROUND</p>
          <h3>SCHOOL &amp; EXPERIENCE</h3>
        </div>

        <div className={styles.stack} style={{ "--peek": `${PEEK}px` } as React.CSSProperties}>
          {folders.map((folder, i) => (
            <article
              className={styles.folder}
              key={folder.label}
              style={
                {
                  "--i": i,
                  "--bg": folder.bg,
                  "--ink": folder.ink,
                  "--accent": folder.accent,
                } as React.CSSProperties
              }
            >
              <div className={styles.tab}>
                <span className={styles.tabSparkle}>
                  <Sparkle />
                </span>
                {folder.label}
              </div>

              <div className={styles.sheet}>
                <div className={styles.intro}>
                  <h4>{folder.headline}</h4>
                  <span className={styles.bigSparkle}>
                    <Sparkle />
                  </span>
                </div>

                <div className={styles.timeline}>
                  <div className={styles.track} aria-hidden="true">
                    <span className={styles.fill} />
                  </div>

                  <ol>
                    {folder.entries.map((entry) => (
                      <li
                        className={styles.entry}
                        key={`${entry.year}-${entry.title}`}
                        data-reached="false"
                      >
                        <span className={styles.bullet}>
                          <Sparkle />
                        </span>
                        <span className={styles.year}>{entry.year}</span>
                        <h5>{entry.title}</h5>
                        {entry.place && <p className={styles.place}>{entry.place}</p>}
                        {entry.note && <p className={styles.note}>{entry.note}</p>}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Journey;