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

// Mixed order so both groups are spread around the globe.
// "color" is what each logo glows in.
const tools: { name: string; icon: string; group: Group; color: string }[] = [
  { name: "HTML", icon: html, group: "development", color: "#ff7a45" },
  { name: "Figma", icon: figma, group: "design", color: "#c084fc" },
  { name: "JavaScript", icon: javascript, group: "development", color: "#ffd93d" },
  { name: "Firebase", icon: firebase, group: "development", color: "#ffb020" },
  { name: "Canva", icon: canva, group: "design", color: "#4fd8e8" },
  { name: "React", icon: react, group: "development", color: "#5ee7ff" },
  { name: "Git", icon: git, group: "development", color: "#ff5f4a" },
  { name: "Framer", icon: framer, group: "design", color: "#ff7ac8" },
  { name: "Tailwind CSS", icon: tailwind, group: "development", color: "#38e0d0" },
  { name: "Adobe Illustrator", icon: adobe, group: "design", color: "#ff9a00" },
];

const stars = Array.from({ length: 220 }, () => ({
  x: Math.random(),
  y: Math.random(),
  size: Math.random() < 0.08 ? 1.8 : 0.4 + Math.random() * 0.8,
  phase: Math.random() * Math.PI * 2,
}));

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
  const skyRef = useRef<HTMLCanvasElement>(null);
  const nodeRefs = useRef<(HTMLLIElement | null)[]>([]);

  const spin = useRef({ x: -0.25, y: 0, vx: 0, vy: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  // index of the tool under the mouse, if any
  const hovered = useRef<number | null>(null);

  const [active, setActive] = useState<Group | null>(null);
  // the tool shown in the callout on the right
  const [focus, setFocus] = useState(0);
  const activeRef = useRef<Group | null>(null);
  activeRef.current = active;

  useGSAP(
    () => {
      const stage = stageRef.current;
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");
      const sky = skyRef.current;
      const skyContext = sky?.getContext("2d");
      const section = sectionRef.current;
      if (!stage || !canvas || !context || !sky || !skyContext || !section) return;

      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let size = 0;

      const resize = () => {
        size = stage.clientWidth;
        const ratio = window.devicePixelRatio || 1;
        canvas.width = size * ratio;
        canvas.height = size * ratio;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        sky.width = section.clientWidth * ratio;
        sky.height = section.clientHeight * ratio;
        skyContext.setTransform(ratio, 0, 0, ratio, 0, 0);
      };
      resize();
      const observer = new ResizeObserver(resize);
      observer.observe(stage);
      observer.observe(section);

      const render = () => {
        const s = spin.current;

        if (!drag.current) {
          s.x += s.vx;
          s.y += s.vy + (still || hovered.current !== null ? 0 : 0.0028);
          s.vx *= 0.94;
          s.vy *= 0.94;
        }

        // Stars twinkle, and slide a little as the globe turns
        const width = section.clientWidth;
        const height = section.clientHeight;
        const time = still ? 0 : gsap.ticker.time;
        skyContext.clearRect(0, 0, width, height);
        skyContext.fillStyle = "#f1eee7";
        stars.forEach((star) => {
          const x = (((star.x * width + s.y * star.size * 18) % width) + width) % width;
          skyContext.globalAlpha = 0.35 + 0.35 * Math.sin(time * 1.6 + star.phase);
          skyContext.beginPath();
          skyContext.arc(x, star.y * height, star.size, 0, Math.PI * 2);
          skyContext.fill();
        });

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
        const radius = size * 0.4;

        context.clearRect(0, 0, size, size);
        context.lineWidth = 1;

        wires.forEach((wire) => {
          const points = wire.map(rotate);
          for (let i = 1; i < points.length; i++) {
            const front = points[i][2] > 0;
            context.strokeStyle = front
              ? "rgba(241, 238, 231, 0.2)"
              : "rgba(241, 238, 231, 0.06)";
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

        let front = -1;
        let frontDepth = -1;

        positions.forEach((position, i) => {
          const node = nodeRefs.current[i];
          if (!node) return;
          const [x, y, z] = rotate(position);
          const depth = (z + 1) / 2; // 0 = back, 1 = front
          node.style.transform = `translate(-50%, -50%) translate(${
            x * radius
          }px, ${y * radius}px) scale(${0.6 + depth * 0.5})`;
          node.style.opacity = String(0.4 + depth * 0.6);
          node.style.zIndex = String(Math.round(depth * 100));

          const allowed = !activeRef.current || tools[i].group === activeRef.current;
          if (allowed && depth > frontDepth) {
            front = i;
            frontDepth = depth;
          }
        });

        setFocus(hovered.current ?? front);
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
          scrollTrigger: { trigger: section, start: "top 70%", once: true },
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
      <canvas className={styles.sky} ref={skyRef} aria-hidden="true" />

      <div className={styles.intro}>
        <header className={styles.header}>
          <p>02 TOOLS</p>
          <h2>WHAT I WORK WITH</h2>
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
                style={{ "--glow": tool.color } as React.CSSProperties}
                data-focus={focus === i}
                onPointerEnter={() => (hovered.current = i)}
                onPointerLeave={() => (hovered.current = null)}
              >
                <span className={styles.tile}>
                  <span className={styles.glow}>
                    {/* the svg is used as a stencil, so black logos can be any color */}
                    <span
                      className={styles.icon}
                      style={{
                        maskImage: `url("${tool.icon}")`,
                        WebkitMaskImage: `url("${tool.icon}")`,
                      }}
                    />
                  </span>
                </span>
                <span className={styles.name}>{tool.name}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <aside
        className={styles.callout}
        style={{ "--glow": tools[focus].color } as React.CSSProperties}
      >
        <p>{tools[focus].group.toUpperCase()}</p>
        <h3>{tools[focus].name}</h3>

      </aside>
    </section>
  );
}

export default Tools;