import { useRef } from "react";
import type { CSSProperties } from "react";
import { useGSAP, gsap } from "../../animations/gsap";
import styles from "./OrbitVisual.module.css";

interface OrbitVisualProps {
  symbol: string;
  glow: string;
  dot: string;
  logo?: string;
  logoVariant?: "computerAid" | "gearedup" | "default";
  /** small text at the bottom; swaps to `cue` on hover */
  note?: string;
  cue?: string;
}

/** Three rings that orbit, a floating core, and a glow that breathes. */
function OrbitVisual({
  symbol,
  glow,
  dot,
  logo,
  logoVariant = "default",
  note = "VISUAL PLACEHOLDER",
  cue,
}: OrbitVisualProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const rings = gsap.utils.toArray<HTMLElement>(`.${styles.ring}`);
        const core = rootRef.current?.querySelector<HTMLElement>(
          `.${styles.core}`
        );

        // [seconds per turn, direction, start angle]
        const specs: [number, number, number][] = [
          [28, 1, 20],
          [19, -1, 140],
          [12, 1, 250],
        ];

        const spin = gsap.timeline();
        rings.forEach((ring, i) => {
          const [duration, dir, start] = specs[i] ?? specs[0];
          spin.fromTo(
            ring,
            { rotation: start },
            {
              rotation: start + 360 * dir,
              duration,
              ease: "none",
              repeat: -1,
            },
            0
          );
        });
        spinRef.current = spin;

        if (core) {
          gsap.fromTo(
            core,
            { y: 5, rotation: -10 },
            {
              y: -6,
              rotation: -4,
              duration: 3.2,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            }
          );
        }

        return () => {
          spinRef.current = null;
        };
      });

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  // hovering (or keyboard-focusing the link around it) spins the rings up
  const boost = (timeScale: number) => {
    if (!spinRef.current) return;
    gsap.to(spinRef.current, {
      timeScale,
      duration: 0.7,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const style = {
    "--orbit-glow": glow,
    "--orbit-dot": dot,
  } as CSSProperties;

  return (
    <div
      className={styles.orbit}
      ref={rootRef}
      style={style}
      aria-hidden="true"
      onPointerEnter={() => boost(4)}
      onPointerLeave={() => boost(1)}
    >
      <span className={styles.ring}>
        <i className={styles.dot} />
      </span>
      <span className={styles.ring}>
        <i className={styles.dot} />
      </span>
      <span className={styles.ring}>
        <i className={styles.dot} />
      </span>

      <span className={styles.core}>
        {logo ? (
          <img
            src={logo}
            alt=""
            className={`${styles.logo} ${
              logoVariant === "computerAid"
                ? styles.logoComputerAid
                : logoVariant === "gearedup"
                  ? styles.logoGearedup
                  : ""
            }`}
          />
        ) : (
          symbol
        )}
      </span>

      <span className={styles.note}>
        <span className={styles.noteText}>{note}</span>
        {cue && <span className={styles.cue}>{cue}</span>}
      </span>
    </div>
  );
}

export default OrbitVisual;