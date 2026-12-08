import { useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useGSAP, gsap } from "../../animations/gsap";
import styles from "./Tools.module.css";

// Change these to match your file names
import html from "../../assets/images/tools/html.svg";
import javascript from "../../assets/images/tools/javascript.svg";
import firebase from "../../assets/images/tools/firebase.svg";
import react from "../../assets/images/tools/react.svg";
import git from "../../assets/images/tools/git.svg";
import tailwind from "../../assets/images/tools/tailwind.svg";
import figma from "../../assets/images/tools/figma.svg";
import canva from "../../assets/images/tools/canva.svg";
import adobe from "../../assets/images/tools/adobe.svg";
import framer from "../../assets/images/tools/framer.svg";

gsap.registerPlugin(ScrollTrigger);

type Group = "development" | "design";

const tools: { name: string; icon: string; group: Group }[] = [
  { name: "HTML", icon: html, group: "development" },
  { name: "Figma", icon: figma, group: "design" },
  { name: "JavaScript", icon: javascript, group: "development" },
  { name: "Firebase", icon: firebase, group: "development" },
  { name: "Canva", icon: canva, group: "design" },
  { name: "React", icon: react, group: "development" },
  { name: "Git", icon: git, group: "development" },
  { name: "Adobe Illustrator", icon: adobe, group: "design" },
  { name: "Tailwind CSS", icon: tailwind, group: "development" },
  { name: "Framer", icon: framer, group: "design" },
];

type Point = [number, number, number];

// Spreads the icons evenly over a sphere
const positions: Point[] = tools.map((_, i) => {
  const y = (1 - (2 * (i + 0.5)) / tools.length) * 0.85;
  const ring = Math.sqrt(1 - y * y);
  const angle = i * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(angle) * ring, y, Math.sin(angle) * ring];
});

// Wireframe: latitude and longitude lines
const STEPS = 64;
const circle = (point: (t: number) => Point) =>
  Array.from({ length: STEPS + 1 }, (_, i) => point((i / STEPS) * Math.PI * 2));

const wires: Point[][] = [
  ...[-60, -30, 0, 30, 60].map((degrees) => {
    const lat = (degrees * Math.PI) / 180;
    return circle((t) => [
      Math.cos(lat) * Math.cos(t),
      Math.sin(lat),
      Math.cos(lat) * Math.sin(t),
    ]);
  }),
  ...Array.from({ length: 6 }, (_, i) => {
    const lon = (i * Math.PI) / 6;
    return circle((t) => [
      Math.cos(t) * Math.cos(lon),
      Math.sin(t),
      Math.cos(t) * Math.sin(lon),
    ]);
  }),
];

function Tools() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodeRefs = useRef<(HTMLLIElement | null)[]>([]);

  const spin = useRef({ x: -0.25, y: 0, vx: 0, vy: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const hovering = useRef(false);

  const [active, setActive] = useState<Group | null>(null);

  useGSAP(
    () => {
      const stage = stageRef.current;
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");
      if (!stage || !canvas || !context) return;

      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let size = 0;

      const resize = () => {
        size = stage.clientWidth;
        const ratio = window.devicePixelRatio || 1;
        canvas.width = size * ratio;
        canvas.height = size * ratio;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
      };
      resize();
      const observer = new ResizeObserver(resize);
      observer.observe(stage);

      const render = () => {
        const s = spin.current;

        if (!drag.current) {
          s.x += s.vx;
          s.y += s.vy + (still || hovering.current ? 0 : 0.0028);
          s.vx *= 0.94;
          s.vy *= 0.94;
        }

        const cosX = Math.cos(s.x);
        const sinX = Math.sin(s.x);
        const cosY = Math.cos(s.y);
        const sinY = Math.sin(s.y);

        const rotate = ([x, y, z]: Point): Point => {
          const x1 = x * cosY + z * sinY;
          const z1 = z * cosY - x * sinY;
          return [x1, y * cosX - z1 * sinX, y * sinX + z1 * cosX];
        };

        const center = size / 2;
        const radius = size * 0.43;

        context.clearRect(0, 0, size, size);
        context.lineWidth = 1;

        wires.forEach((wire) => {
          const points = wire.map(rotate);
          for (let i = 1; i < points.length; i++) {
            const front = points[i][2] > 0;
            context.strokeStyle = front
              ? "rgba(205, 190, 255, 0.28)"
              : "rgba(205, 190, 255, 0.09)";
            context.beginPath();
            context.moveTo(
              center + points[i - 1][0] * radius,
              center + points[i - 1][1] * radius
            );
            context.lineTo(
              center + points[i][0] * radius,
              center + points[i][1] * radius
            );
            context.stroke();
          }
        });

        positions.forEach((position, i) => {
          const node = nodeRefs.current[i];
          if (!node) return;
          const [x, y, z] = rotate(position);
          const depth = (z + 1) / 2; // 0 = back, 1 = front
          node.style.transform = `translate(-50%, -50%) translate(${
            x * radius
          }px, ${y * radius}px) scale(${0.6 + depth * 0.5})`;
          node.style.opacity = String(0.3 + depth * 0.7);
          node.style.zIndex = String(Math.round(depth * 100));
        });
      };

      gsap.ticker.add(render);

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(`.${styles.header} > *`, {
          y: 46,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: sectionRef.current, start: "top 70%", once: true },
        });

        gsap.from(stage, {
          scale: 0.4,
          autoAlpha: 0,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: stage,
            start: "top 80%",
            once: true,
            onEnter: () => {
              spin.current.vy = 0.12; // spins up as it appears
            },
          },
        });
      });

      return () => {
        gsap.ticker.remove(render);
        observer.disconnect();
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY };
    spin.current.vx = 0;
    spin.current.vy = 0;
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const last = drag.current;
    if (!last) return;
    const s = spin.current;
    s.vy = (event.clientX - last.x) * 0.006;
    s.vx = -(event.clientY - last.y) * 0.006;
    s.y += s.vy;
    s.x += s.vx;
    drag.current = { x: event.clientX, y: event.clientY };
  };

  const onPointerEnd = () => {
    drag.current = null;
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [0, -0.04],
      ArrowRight: [0, 0.04],
      ArrowUp: [0.04, 0],
      ArrowDown: [-0.04, 0],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    spin.current.vx = move[0];
    spin.current.vy = move[1];
  };

  return (
    <section className={styles.tools} id="tools" ref={sectionRef}>
      <div className={styles.layout}>
        <div className={styles.info}>
          <header className={styles.header}>
            <p>02 TOOLS</p>
            <h2>WHAT I WORK WITH</h2>
            <span className={styles.description}>
              A collection of technologies and creative tools I use to bring ideas to life.
            </span>
          </header>

          <div className={styles.filters}>
            {(["development", "design"] as Group[]).map((group) => (
              <button
                type="button"
                key={group}
                aria-pressed={active === group}
                onClick={() => setActive(active === group ? null : group)}
              >
                {group.toUpperCase()}
              </button>
            ))}
          </div>

          <p className={styles.hint}>DRAG TO SPIN THE GLOBE ↗</p>
        </div>

        <div
          className={styles.stage}
          ref={stageRef}
          tabIndex={0}
          aria-label="Globe of tools. Drag or use the arrow keys to rotate."
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onKeyDown={onKeyDown}
        >
          <canvas ref={canvasRef} aria-hidden="true" />

          <ul>
            {tools.map((tool, i) => (
              <li
                key={tool.name}
                ref={(node) => {
                  nodeRefs.current[i] = node;
                }}
              >
                <div
                  className={`${styles.tool} ${
                    active && active !== tool.group ? styles.dimmed : ""
                  }`}
                  onPointerEnter={() => (hovering.current = true)}
                  onPointerLeave={() => (hovering.current = false)}
                >
                  <span className={styles.tile}>
                    <img src={tool.icon} alt="" draggable={false} />
                  </span>
                  <span className={styles.name}>{tool.name}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default Tools;