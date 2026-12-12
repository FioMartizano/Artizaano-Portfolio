import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useGSAP, gsap } from "../../animations/gsap";
import styles from "./Contacts.module.css";

gsap.registerPlugin(ScrollTrigger);

/* ================================
   EDIT THIS
================================ */

const EMAIL = "artizaano@gmail.com";

// Add more here (LinkedIn, Instagram, Behance...) and they show up in the list.
const socials = [
  {
    label: "LinkedIn",
    handle: "Fiona Marie Martizano",
    href: "https://www.linkedin.com/in/fiona-marie-martizano-54670b3b1/",
  },
  {
    label: "Instagram",
    handle: "@artizaano",
    href: "https://www.instagram.com/artizaano/",
  },
  {
    label: "GitHub",
    handle: "FioMartizano",
    href: "https://github.com/FioMartizano",
  },
];

const LOCATION = "Dasmariñas, Cavite, PH";
const TIME_ZONE = "Asia/Manila";

// Set to "" to hide the availability badge
const AVAILABILITY = "Available for internship";

const MARQUEE = "LET'S WORK TOGETHER";

/* ================================ */

function Sparkle() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z" />
    </svg>
  );
}

// Live local time, so visitors know when you are around
function useLocalTime() {
  const format = () =>
    new Intl.DateTimeFormat("en-US", {
      timeZone: TIME_ZONE,
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date());

  const [time, setTime] = useState(format);

  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 20_000);
    return () => window.clearInterval(id);
  }, []);

  return time;
}

function Contacts() {
  const sectionRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const time = useLocalTime();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(`.${styles.reveal}`, {
          y: 60,
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: `.${styles.content}`,
            start: "top 80%",
            once: true,
          },
        });

        // The sparkles in the corners spin a little as you scroll past
        gsap.to(`.${styles.floaty}`, {
          rotation: 180,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 1,
          },
        });
      });

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked: the mailto link still works
    }
  };

  const toTop = () =>
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });

  const band = Array.from({ length: 8 }, (_, i) => (
    <span key={i} className={styles.bandItem}>
      {MARQUEE}
      <span className={styles.bandSparkle}>
        <Sparkle />
      </span>
    </span>
  ));

  return (
    <section className={styles.contact} id="contact" ref={sectionRef}>
      <div className={styles.sheet}>
        {/* the band slides sideways by itself */}
        <div className={styles.band} aria-hidden="true">
          <div className={styles.bandTrack}>
            {band}
            {band}
          </div>
        </div>

        <span className={`${styles.floaty} ${styles.floatyOne}`} aria-hidden="true">
          <Sparkle />
        </span>
        <span className={`${styles.floaty} ${styles.floatyTwo}`} aria-hidden="true">
          <Sparkle />
        </span>

        <div className={styles.content}>
          <p className={`${styles.label} ${styles.reveal}`}>05 CONTACT</p>

          <div className={`${styles.titleBox} ${styles.reveal}`}>
            <h2 className={styles.title}>SAY HELLO.</h2>
          </div>

          {AVAILABILITY && (
            <p className={`${styles.badge} ${styles.reveal}`}>
              <span className={styles.dot} aria-hidden="true" />
              {AVAILABILITY}
            </p>
          )}

          <div className={`${styles.emailRow} ${styles.reveal}`}>
            <a className={styles.email} href={`mailto:${EMAIL}`}>
              {EMAIL}
              <span aria-hidden="true">↗</span>
            </a>

            <button type="button" className={styles.copy} onClick={copyEmail}>
              {copied ? "COPIED ✓" : "COPY"}
            </button>
            <span className={styles.srOnly} role="status">
              {copied ? "Email copied to clipboard" : ""}
            </span>
          </div>

          <dl className={`${styles.details} ${styles.reveal}`}>
            {socials.map((social) => (
              <div key={social.label}>
                <dt>{social.label.toUpperCase()}</dt>
                <dd>
                  <a href={social.href} target="_blank" rel="noreferrer">
                    {social.handle} <span aria-hidden="true">↗</span>
                  </a>
                </dd>
              </div>
            ))}

            <div>
              <dt>BASED IN</dt>
              <dd>{LOCATION}</dd>
            </div>

            <div>
              <dt>LOCAL TIME</dt>
              <dd>{time}</dd>
            </div>
          </dl>
        </div>

        <footer className={styles.footer}>
          <span>© {new Date().getFullYear()} ARTIZAANO®</span>
          <button type="button" onClick={toTop}>
            BACK TO TOP <span aria-hidden="true">↑</span>
          </button>
        </footer>
      </div>
    </section>
  );
}

export default Contacts;