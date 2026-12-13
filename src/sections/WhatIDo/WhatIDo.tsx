import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useGSAP, gsap } from "../../animations/gsap";
import "@fontsource/permanent-marker";
import "@fontsource/covered-by-your-grace";
import styles from "./WhatIDo.module.css";

import lawrence from "../../assets/images/stickers/sticker_1.png";
import bringMe from "../../assets/images/stickers/sticker_2.png";
import helloWorld from "../../assets/images/stickers/sticker_3.png";
import ticket from "../../assets/images/stickers/sticker_4.png";
import smiley from "../../assets/images/stickers/sticker_5.png";

gsap.registerPlugin(ScrollTrigger);

/* ================================
   EDIT THIS: the four books.
   Everything on the covers and on the diary pages comes from here.
================================ */

type Entry = {
  number: string;
  title: string; // on the cover (words go on separate lines)
  bg: string; // cover color
  ink: string; // text color on the cover
  greeting: string; // handwritten heading on the page
  paragraphs: string[];
  tags: string[]; // little stickers at the bottom of the page
  link?: { href: string; label: string };
  stickers: Sticker[]; // the stickers stuck on the notebook cover
};

// x and y are percent of the cover, rot is degrees.
// Stickers are stacked in order: the last one is on top.
// For kind "image": src is the picture and w is its width (percent of the cover).
type Sticker = {
  kind: "label" | "round" | "diamond" | "barcode" | "image";
  text?: string;
  src?: string;
  w?: number;
  tone?: "accent" | "paper" | "yellow" | "pink" | "green";
  x: number;
  y: number;
  rot: number;
};

const entries: Entry[] = [
  {
    number: "01",
    title: "Web Design",
    bg: "#6d35f2",
    ink: "#f1eee7",
    greeting: "Dear diary,",
    paragraphs: [
      "Today I designed another website. I'm more on the UI/UX side of web design: I care about how a page feels to use, how it flows, and how it looks while you do.",
      "I do use AI tools to help me with the development process, but I do the creative work myself.",
    ],
    tags: ["UI/UX", "AI-assisted", "Figma", "Framer"],
    link: { href: "/works", label: "See my projects" },
    stickers: [
      { kind: "image", src: helloWorld, w: 58, x: 2, y: 27, rot: -6 },
      { kind: "image", src: ticket, w: 48, x: 38, y: 66, rot: 5 },
      { kind: "image", src: smiley, w: 30, x: 52, y: 26, rot: 12 },
      { kind: "label", text: "UI/UX", tone: "accent", x: 7, y: 70, rot: -5 },
      { kind: "diamond", text: "!", x: 60, y: 56, rot: 8 },
      { kind: "round", text: "</>", tone: "green", x: 64, y: 80, rot: -10 },
      { kind: "label", text: "AI-ASSISTED", tone: "paper", x: 8, y: 83, rot: 3 },
    ],
  },
  {
    number: "02",
    title: "Branding",
    bg: "#ff6a2b",
    ink: "#0b0b0d",
    greeting: "Dear diary,",
    paragraphs: [
      "I'm really into branding, and I'm also honest about this one: I have so much to learn.",
      "Colors, type, logos, how a brand feels everywhere it shows up. I'm trying things out one small project at a time, starting with my own.",
    ],
    tags: ["Still learning", "Identity", "Illustrator"],
    link: { href: "/archives", label: "See the archive" },
    stickers: [
      { kind: "image", src: smiley, w: 50, x: 4, y: 29, rot: -10 },
      { kind: "image", src: ticket, w: 52, x: 42, y: 44, rot: 7 },
      { kind: "diamond", text: "!", x: 8, y: 66, rot: -6 },
      { kind: "label", text: "STILL LEARNING", tone: "yellow", x: 10, y: 78, rot: 4 },
      { kind: "label", text: "LOGO?", tone: "accent", x: 50, y: 70, rot: -5 },
      { kind: "barcode", x: 52, y: 84, rot: 3 },
    ],
  },
  {
    number: "03",
    title: "Visual Design",
    bg: "#c8ff2e",
    ink: "#0b0b0d",
    greeting: "Dear diary,",
    paragraphs: [
      "Typography and motion are where I have the most fun. I like making letters move and making a plain screen feel alive.",
      "And there's more than that: posters, layouts and small visual experiments, whatever I feel like trying that day.",
    ],
    tags: ["Typography", "Motion design", "Experiments"],
    link: { href: "/archives", label: "See the archive" },
    stickers: [
      { kind: "image", src: bringMe, w: 64, x: 2, y: 25, rot: -5 },
      { kind: "round", text: "Aa", tone: "accent", x: 62, y: 30, rot: 10 },
      { kind: "image", src: ticket, w: 44, x: 40, y: 72, rot: -8 },
      { kind: "label", text: "KERNING", tone: "pink", x: 5, y: 84, rot: -4 },
      { kind: "diamond", text: "!", x: 24, y: 69, rot: 8 },
    ],
  },
  {
    number: "04",
    title: "Digital Art",
    bg: "#3b6fe0",
    ink: "#f1eee7",
    greeting: "Dear diary,",
    paragraphs: [
      "I create digital art too. It's the most free part of what I do: just me, a canvas and an idea.",
      "Illustrations, characters, colors I can't use anywhere else. A lot of it ends up in my archive.",
    ],
    tags: ["Illustration", "Procreate", "Characters"],
    link: { href: "/archives", label: "See the archive" },
    stickers: [
      { kind: "image", src: lawrence, w: 42, x: 4, y: 26, rot: -7 },
      { kind: "image", src: helloWorld, w: 46, x: 44, y: 50, rot: 8 },
      { kind: "image", src: smiley, w: 27, x: 6, y: 68, rot: 10 },
      { kind: "label", text: "PROCREATE", tone: "paper", x: 26, y: 82, rot: -3 },
      { kind: "barcode", x: 60, y: 86, rot: 4 },
      { kind: "round", text: "✦", tone: "yellow", x: 44, y: 36, rot: 10 },
    ],
  },
];

// How far each book is turned on the shelf (degrees)
const TILTS = [-30, -20, -26, -22];

/* ================================ */

function Sparkle() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z" />
    </svg>
  );
}

// The notebook cover: black, with an elastic band, a name tag and stickers.
// It is used on the shelf and on the cover that swings open
function Cover({ entry }: { entry: Entry }) {
  const tones = {
    accent: styles.tAccent,
    paper: styles.tPaper,
    yellow: styles.tYellow,
    pink: styles.tPink,
    green: styles.tGreen,
  };

  return (
    <span className={styles.cover}>
      <span className={styles.nameTag}>
        <span className={styles.nameHello}>
          HELLO<small>my diary is</small>
        </span>
        <span className={styles.nameBody}>{entry.title}</span>
      </span>

      {entry.stickers.map((sticker, i) => (
        <span
          key={i}
          className={`${styles.sticker} ${styles[sticker.kind]} ${
            sticker.tone ? tones[sticker.tone] : ""
          }`}
          style={
            {
              "--x": `${sticker.x}%`,
              "--y": `${sticker.y}%`,
              "--r": `${sticker.rot}deg`,
              "--sw": sticker.w,
            } as React.CSSProperties
          }
        >
          {sticker.kind === "image" ? (
            <img src={sticker.src} alt="" draggable={false} />
          ) : (
            sticker.text && <span>{sticker.text}</span>
          )}
        </span>
      ))}

      <span className={styles.band} />

      <span className={styles.coverNo}>DIARY N°{entry.number}</span>
    </span>
  );
}

function WhatIDo() {
  const location = useLocation();
  const sectionRef = useRef<HTMLElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const closing = useRef(false);

  const [open, setOpen] = useState<number | null>(null);

  const reduceMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- the shelf comes in as you scroll ---------- */

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(`.${styles.header} > *`, {
          y: 40,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: `.${styles.header}`, start: "top 85%", once: true },
        });

        gsap.from(`.${styles.slot}`, {
          y: 90,
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: `.${styles.shelf}`, start: "top 85%", once: true },
        });
      });

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  /* ---------- opening and closing a book ---------- */

  const close = () => {
    const overlay = overlayRef.current;
    const wrap = wrapRef.current;

    if (closing.current) return;
    if (!overlay || !wrap || reduceMotion()) {
      setOpen(null);
      return;
    }

    closing.current = true;
    gsap
      .timeline({
        onComplete: () => {
          closing.current = false;
          setOpen(null);
        },
      })
      .to(wrap, { y: 40, scale: 0.92, duration: 0.25, ease: "power2.in" }, 0)
      .to(overlay, { autoAlpha: 0, duration: 0.25 }, 0);
  };

  useEffect(() => {
    if (open === null) return;

    const overlay = overlayRef.current;
    const wrap = wrapRef.current;
    const cover = coverRef.current;
    if (!overlay || !wrap || !cover) return;

    lastFocus.current = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = "hidden";

    const ctx = gsap.context(() => {
      if (reduceMotion()) {
        gsap.set(cover, { autoAlpha: 0 });
        return;
      }

      // the book rises, then its cover swings open onto the page
      gsap
        .timeline()
        .fromTo(overlay, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
        .fromTo(
          wrap,
          { y: 70, scale: 0.78 },
          { y: 0, scale: 1, duration: 0.6, ease: "power3.out" },
          0
        )
        .fromTo(
          cover,
          { rotateY: 0, autoAlpha: 1 },
          { rotateY: -172, duration: 1, ease: "power3.inOut" },
          0.35
        )
        .to(cover, { autoAlpha: 0, duration: 0.2 }, 1.15);
    }, overlay);

    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        return;
      }

      // keep Tab inside the open page
      if (event.key === "Tab") {
        const items = overlay.querySelectorAll<HTMLElement>("button, a[href]");
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      ctx.revert();
      document.documentElement.style.overflow = "";
      lastFocus.current?.focus?.();
    };
  }, [open]);

  const current = open === null ? null : entries[open];

  const page = current && (
    <div
      className={styles.overlay}
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Diary entry: ${current.title}`}
    >
      <div className={styles.backdrop} onClick={close} />

      <div
        className={styles.sheetWrap}
        ref={wrapRef}
        style={{ "--bg": current.bg } as React.CSSProperties}
      >
        <div className={styles.pageBox}>
          <span className={styles.tape} aria-hidden="true" />

          <button
            type="button"
            className={styles.close}
            ref={closeRef}
            onClick={close}
            aria-label="Close diary entry"
          >
            ✕
          </button>

          <p className={styles.entryNumber}>ENTRY N°{current.number}</p>

          <h3 className={styles.greeting}>{current.greeting}</h3>

          {current.paragraphs.map((text) => (
            <p className={styles.paragraph} key={text}>
              {text}
            </p>
          ))}

          <ul className={styles.tags}>
            {current.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>

          {current.link && (
            <Link
              className={styles.pageLink}
              to={current.link.href}
              state={{
                returnTo: {
                  pathname: location.pathname,
                  scrollY: window.scrollY,
                },
              }}
              onClick={close}
            >
              {current.link.label} →
            </Link>
          )}

          <span className={styles.pageSparkle} aria-hidden="true">
            <Sparkle />
          </span>
        </div>

        {/* the cover that swings open */}
        <div
          className={styles.coverFlip}
          ref={coverRef}
          aria-hidden="true"
          style={{ "--bg": current.bg, "--ink": current.ink } as React.CSSProperties}
        >
          <Cover entry={current} />
        </div>
      </div>
    </div>
  );

  return (
    <section className={styles.section} id="what-i-do" ref={sectionRef}>
      <header className={styles.header}>
        <p>THE DIARY</p>
        <h2>WHAT I DO</h2>
      </header>

      <ul className={styles.shelf}>
        {entries.map((entry, i) => (
          <li className={styles.slot} key={entry.number}>
            <button
              type="button"
              className={styles.hit}
              aria-haspopup="dialog"
              aria-label={`Open the diary entry about ${entry.title}`}
              onClick={() => setOpen(i)}
              style={
                {
                  "--bg": entry.bg,
                  "--ink": entry.ink,
                  "--ry": `${TILTS[i % TILTS.length]}deg`,
                } as React.CSSProperties
              }
            >
              <span className={styles.book}>
                <span className={styles.front}>
                  <Cover entry={entry} />
                </span>
                <span className={styles.pagesEdge} />
                <span className={styles.spine} />
                <span className={styles.back} />
              </span>

              <span className={styles.floor} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      {open !== null && createPortal(page, document.body)}
    </section>
  );
}

export default WhatIDo;