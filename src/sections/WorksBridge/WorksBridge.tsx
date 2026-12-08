import { useId, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useGSAP, gsap } from "../../animations/gsap";
import styles from "./WorksBridge.module.css";

gsap.registerPlugin(ScrollTrigger);

/* ================================
   WORKS BRIDGE
   The transition between About and Selected Works.

   A violet blob swells up out of the dark and keeps morphing. Giant type
   sits across it and is only filled in where it overlaps the blob (outside
   the blob you just see a thin outline). All of it is tied to scroll, so
   the section feels like it is being pulled through rather than just
   scrolled past.

   It has no pin of its own: the stage uses CSS `position: sticky`, so it
   never fights the pin in SelectedWorks.

   EDIT THIS:
     <WorksBridge lines={["SELECTED", "WORKS"]} />
   One string per line. Two lines of 5 to 9 letters works best.
================================ */

type WorksBridgeProps = {
  /** The giant words, one string per line. */
  lines?: string[];
};

type Pt = [number, number];

const DEFAULT_LINES = ["SELECTED", "WORKS"];

/* ---------- how big things get (tweak these) ---------- */

const BLOB_START = 0.2; // small drop at the start
const BLOB_MID = 1.25; // size when the stage first sticks
const BLOB_PEAK = 1.7; // biggest size while stuck (floods the screen)
const BLOB_END = 0.1; // size at the seam with Selected Works

const GLOW_START = 0.5; // glow scale at the start
const GLOW_PEAK = 2.8; // glow scale at the peak

/* ---------- timeline phases (share of the scroll, 0 to 1) ----------
   GROW:  the section scrolls up into view and the blob swells.
   HOLD:  the stage is stuck and the blob keeps swelling.
   LEAVE: blob and words leave, so the seam with Selected Works is clean.
   Keep the LEAVE phase short: it is the part where the screen is emptying,
   so a long one feels like dead space. */
const GROW_END = 0.42;
const LEAVE_START = 0.84;

/* ---------- blob ---------- */

const BLOB_POINTS = 9;

// Every point of the blob drifts on its own rhythm, so the shape never
// settles into a circle. Values are fixed (not random) so it looks the same
// on every load.
const WOBBLE = Array.from({ length: BLOB_POINTS }, (_, i) => ({
  base: 1 + (((i * 7) % 5) - 2) * 0.05, // a lopsided resting shape
  phase: i * 2.4,
  speed: 0.55 + (i % 4) * 0.18,
  amp: 0.08 + (i % 3) * 0.04,
}));

const f = (n: number) => n.toFixed(1);

/** Smooth curve through the points (Catmull-Rom turned into cubic Beziers). */
function smoothPath(pts: Pt[], closed: boolean) {
  const n = pts.length;
  const at = (i: number) =>
    closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];

  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  const segments = closed ? n : n - 1;

  for (let i = 0; i < segments; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);

    d +=
      `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ` +
      `${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ` +
      `${f(p2[0])} ${f(p2[1])}`;
  }

  return closed ? `${d}Z` : d;
}

function WorksBridge({ lines = DEFAULT_LINES }: WorksBridgeProps) {
  // Unique id for the clip path (colons in React ids break url(#...))
  const clipId = `bridge-clip-${useId().replace(/:/g, "")}`;

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const blobRef = useRef<SVGPathElement>(null);
  const clipRef = useRef<SVGPathElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      const glow = glowRef.current;
      const svg = svgRef.current;
      const blob = blobRef.current;
      const clip = clipRef.current;

      if (!section || !stage || !glow || !svg || !blob || !clip) return;

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      // Everything the timeline animates lives on this one object.
      const scene = {
        w: 1440,
        h: 900,
        cx: 720,
        cy: 450,
        R: 400, // blob radius at scale 1
        t: 0, // wobble clock
        scale: 1,
        rot: 0,
      };

      // Continuous "breathing" pulse layered on top of the scroll scale.
      const pulse = { value: 0 };

      // The blob and the clip path always get the same shape, so the words
      // are cut by exactly what you see.
      const render = () => {
        const pts: Pt[] = WOBBLE.map((p, i) => {
          const angle =
            (i / BLOB_POINTS) * Math.PI * 2 + (scene.rot * Math.PI) / 180;
          const r =
            scene.R *
            scene.scale *
            (1 + pulse.value) * // the breathing
            p.base *
            (1 + p.amp * Math.sin(scene.t * p.speed + p.phase));

          return [scene.cx + Math.cos(angle) * r, scene.cy + Math.sin(angle) * r];
        });

        const d = smoothPath(pts, true);
        blob.setAttribute("d", d);
        clip.setAttribute("d", d);
      };

      // Sizes the scene to the stage, fits the words to the screen width and
      // redraws the blob. SVG units are CSS pixels (viewBox = stage size).
      const layout = () => {
        const w = stage.clientWidth || 1;
        const h = stage.clientHeight || 1;

        scene.w = w;
        scene.h = h;
        scene.cx = w / 2;
        scene.cy = h / 2;
        // Fills the width on a phone, and stays a blob (not a flood) on a
        // wide screen where the height is the limit.
        scene.R = Math.min(w * 0.5, h * 0.44);

        svg.setAttribute("viewBox", `0 0 ${w} ${h}`);

        // --- fit each word to the same wide measure (it bleeds off the edges)
        const copies = Array.from(
          svg.querySelectorAll<SVGTextElement>("[data-line]")
        );
        const copiesOf = (i: number) =>
          copies.filter((el) => el.dataset.line === String(i));

        const lengths = lines.map((_, i) => {
          const probe = copiesOf(i)[0];
          if (!probe) return 1;
          probe.setAttribute("font-size", "100");
          return probe.getComputedTextLength() || 1;
        });

        const measure = Math.max(w * 1.12, 520);
        const CAP = 0.72; // cap height as a share of font size
        const GAP = 0.1; // gap between lines as a share of font size

        let sizes = lengths.map((len) => (100 * measure) / len);

        const heightOf = (list: number[]) => {
          const avg = list.reduce((a, s) => a + s, 0) / list.length;
          return (
            list.reduce((a, s) => a + s * CAP, 0) + avg * GAP * (list.length - 1)
          );
        };

        // never taller than the stage
        const maxHeight = h * 0.82;
        const total = heightOf(sizes);
        if (total > maxHeight) {
          sizes = sizes.map((s) => (s * maxHeight) / total);
        }

        const gap = (sizes.reduce((a, s) => a + s, 0) / sizes.length) * GAP;
        let top = scene.cy - heightOf(sizes) / 2;

        sizes.forEach((size, i) => {
          const baseline = top + size * CAP;

          copiesOf(i).forEach((el) => {
            el.setAttribute("font-size", String(size));
            el.setAttribute("x", String(scene.cx));
            el.setAttribute("y", String(baseline));
          });

          top = baseline + gap;
        });
      };

      layout();
      render();

      // Re-fit when the stage resizes and once the display font has loaded
      // (the words are measured, so they need the real font).
      let alive = true;
      const refit = () => {
        if (!alive) return;
        layout();
        render();
      };

      const observer = new ResizeObserver(refit);
      observer.observe(stage);
      document.fonts?.ready.then(refit);

      // Reduced motion: show the finished picture and nothing moves.
      if (reduceMotion) {
        return () => {
          alive = false;
          observer.disconnect();
        };
      }

      const q = gsap.utils.selector(svg);

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top 85%",
          end: "bottom bottom",
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      const HOLD = LEAVE_START - GROW_END; // length of the stuck phase
      const LEAVE = 1 - LEAVE_START; // length of the leaving phase

      // The blob grows from a small drop, keeps swelling while stuck until it
      // nearly floods the screen, then pulls itself back into nothing as the
      // section lets go. It also turns slowly the whole way.
      tl.fromTo(
        scene,
        { scale: BLOB_START },
        { scale: BLOB_MID, duration: GROW_END, ease: "power3.out", onUpdate: render },
        0
      )
        .fromTo(
          scene,
          { scale: BLOB_MID },
          {
            scale: BLOB_PEAK,
            duration: HOLD,
            immediateRender: false,
            onUpdate: render,
          },
          GROW_END
        )
        .fromTo(
          scene,
          { scale: BLOB_PEAK },
          {
            scale: BLOB_END,
            duration: LEAVE,
            ease: "power2.in",
            immediateRender: false,
            onUpdate: render,
          },
          LEAVE_START
        )
        .fromTo(
          scene,
          { rot: 0 },
          { rot: 50, duration: 1, onUpdate: render },
          0
        );

      // The purple haze grows a lot with scroll, then fades out near the end
      // so the seam stays clean.
      tl.fromTo(
        glow,
        { scale: GLOW_START, autoAlpha: 0.35 },
        { scale: GLOW_PEAK, autoAlpha: 1, duration: LEAVE_START, ease: "power2.out" },
        0
      ).to(
        glow,
        { scale: 1.4, autoAlpha: 0, duration: LEAVE, ease: "power2.in" },
        LEAVE_START
      );

      // The continuous "breathing" pulse.
      const pulseTl = gsap.timeline({ repeat: -1, yoyo: true, ease: "sine.inOut" });
      pulseTl.to(pulse, {
        value: 0.08, // how much it grows at the peak (8%)
        duration: 1.4,
        onUpdate: () => {
          // only touch the blob while it's actually visible
          if (scene.scale > 0.01) render();
        },
      });

      // The words slide in from opposite sides, drift while stuck, then
      // leave the same way.
      lines.forEach((_, i) => {
        const dir = i % 2 === 0 ? -1 : 1;
        const els = q(`[data-slide="${i}"]`);

        tl.fromTo(
          els,
          { x: () => dir * scene.w * 0.6 },
          { x: 0, duration: 0.4, ease: "power3.out" },
          0.02 + i * 0.04
        )
          .fromTo(
            els,
            { x: 0 },
            {
              x: () => -dir * scene.w * 0.06,
              duration: LEAVE_START - 0.47,
              immediateRender: false,
            },
            0.47
          )
          .fromTo(
            els,
            { x: () => -dir * scene.w * 0.06 },
            {
              // far enough that the whole word is off screen
              x: () => -dir * scene.w * 1.1,
              duration: LEAVE,
              ease: "power2.in",
              immediateRender: false,
            },
            LEAVE_START
          );
      });

      // The blob keeps wobbling while it is anywhere near the screen, and
      // the clock stops when it is not (no wasted frames).
      const tick = (time: number) => {
        scene.t = time;
        render();
      };

      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          if (self.isActive) gsap.ticker.add(tick);
          else gsap.ticker.remove(tick);
        },
      });

      return () => {
        alive = false;
        observer.disconnect();
        gsap.ticker.remove(tick);
        pulseTl.kill();
      };
    },
    { scope: sectionRef, dependencies: [lines.join("|")] }
  );

  // Both copies of each word move together: one is the outline, the other
  // is the filled version that gets clipped to the blob.
  const words = (
    <>
      {lines.map((line, i) => (
        <g data-slide={i} key={`${line}-${i}`}>
          <text className={styles.word} data-line={i} fontSize={100}>
            {line}
          </text>
        </g>
      ))}
    </>
  );

  return (
    <section
      className={styles.bridge}
      ref={sectionRef}
      aria-hidden="true" // decoration only: the real headings are in Works
    >
      <div className={styles.stage} ref={stageRef}>
        <div className={styles.glow} ref={glowRef} />

        <svg className={styles.svg} ref={svgRef}>
          <defs>
            <clipPath id={clipId}>
              <path ref={clipRef} />
            </clipPath>
          </defs>

          <path className={styles.blob} ref={blobRef} />

          {/* thin outline: the words are readable even outside the blob */}
          <g className={styles.outline}>{words}</g>

          {/* filled copy: only shows where it overlaps the blob */}
          <g clipPath={`url(#${clipId})`}>
            <g className={styles.fill}>{words}</g>
          </g>
        </svg>
      </div>
    </section>
  );
}

export default WorksBridge;