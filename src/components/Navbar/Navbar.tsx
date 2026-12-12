import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import styles from "./Navbar.module.css";

const links = [
  { href: "#works", number: "01", label: "PROJECTS" },
  { href: "#about", number: "02", label: "ABOUT" },
  { href: "#tools", number: "03", label: "TOOLS" },
  { href: "#contact", number: "04", label: "CONTACT" },
];

function Navbar() {
  // past the top of the page: the bar gets a blurred background
  const [scrolled, setScrolled] = useState(false);
  // scrolling down: the bar slides away. Scrolling up: it comes back
  const [hidden, setHidden] = useState(false);
  // the section you are currently in
  const [active, setActive] = useState<string | null>(null);
  // the menu on small screens
  const [open, setOpen] = useState(false);

  const openRef = useRef(false);
  openRef.current = open;

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      const delta = y - lastY;

      setScrolled(y > 40);

      // ignore tiny movements so it doesn't flicker
      if (Math.abs(delta) > 6) {
        setHidden(delta > 0 && y > 240 && !openRef.current);
        lastY = y;
      }

      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the link of the section that is crossing the middle of the screen
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id;
          if (entry.isIntersecting) setActive(id);
          else setActive((current) => (current === id ? null : current));
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );

    links.forEach((link) => {
      const section = document.getElementById(link.href.slice(1));
      if (section) observer.observe(section);
    });

    return () => observer.disconnect();
  }, []);

  // Escape closes the menu
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const bar = (
    <nav
      className={styles.navbar}
      aria-label="Main"
      data-scrolled={scrolled}
      data-hidden={hidden}
      data-open={open}
    >
      <a href="/" className={styles.logo}>
        ARTIZAANO®
      </a>

      <button
        type="button"
        className={styles.menuButton}
        aria-expanded={open}
        aria-controls="nav-links"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "CLOSE" : "MENU"}
      </button>

      <div className={styles.navLinks} id="nav-links">
        {links.map((link, i) => (
          <a
            key={link.href}
            href={link.href}
            data-active={active === link.href.slice(1)}
            aria-current={
              active === link.href.slice(1) ? "location" : undefined
            }
            style={{ "--i": i } as React.CSSProperties}
            onClick={() => setOpen(false)}
          >
            <span className={styles.navNumber}>{link.number}</span>
            <span>{link.label}</span>
          </a>
        ))}
      </div>
    </nav>
  );

  return (
    <>
      {/* The bar is fixed, so this keeps the space it used to take in the page */}
      <div className={styles.spacer} aria-hidden="true" />

      {/* The bar is drawn straight onto the page body. Wherever <Navbar /> is
          placed (inside the hero, say), a parent with a transform or its own
          layer can't trap it, and later sections can't paint over it. */}
      {createPortal(bar, document.body)}
    </>
  );
}

export default Navbar;