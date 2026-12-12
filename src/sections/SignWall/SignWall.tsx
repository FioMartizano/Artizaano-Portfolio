import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "@fontsource/permanent-marker";

import { useGSAP, gsap } from "../../animations/gsap";
import styles from "./SignWall.module.css";

gsap.registerPlugin(ScrollTrigger);

/* ================================
   EDIT THIS: wall settings
================================ */

const STORAGE_KEY = "artizaano-sign-wall-v2";
const MAX_STICKERS = 22;
const MAX_NAME = 20;

const COLORS = [
  { name: "Acid", bg: "#c8ff2e", ink: "#0b0b0d" },
  { name: "Violet", bg: "#6d35f2", ink: "#f1eee7" },
  { name: "Paper", bg: "#f1eee7", ink: "#0b0b0d" },
  { name: "Orange", bg: "#ff5a1f", ink: "#0b0b0d" },
  { name: "Pink", bg: "#ff6eb4", ink: "#0b0b0d" },
];

type Variant = "tag" | "hello" | "was";

type Item = {
  id: string;
  name: string;
  variant: Variant;
  color: number;
  x: number; // percent of full-bleed wall
  y: number;
  rot: number;
  scale: number;
  z: number;
  date: string;
};

// Pre-populated so the wall feels alive on first load
const STARTERS: Omit<Item, "id" | "z">[] = [
  { name: "Fio", variant: "tag", color: 0, x: 24, y: 54, rot: -8, scale: 1.15, date: "12.12.26" },
  { name: "ARTIZAANO", variant: "was", color: 1, x: 74, y: 34, rot: 6, scale: 1, date: "12.12.26" },
  { name: "you?", variant: "hello", color: 2, x: 56, y: 62, rot: -4, scale: 0.95, date: "12.12.26" },
];

/* ================================ */

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

const cleanName = (raw: string) =>
  raw
    .replace(/[\u0000-\u001f\u007f<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_NAME);

const today = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${String(d.getFullYear()).slice(-2)}`;
};

const uid = () => Math.random().toString(36).slice(2, 9);

function readSaved(): Item[] | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return null;

    return data
      .filter(
        (item) =>
          item &&
          typeof item.name === "string" &&
          (item.variant === "tag" || item.variant === "hello" || item.variant === "was") &&
          Number.isFinite(item.x) &&
          Number.isFinite(item.y)
      )
      .slice(-MAX_STICKERS)
      .map((item, i) => ({
        id: typeof item.id === "string" ? item.id : uid(),
        name: cleanName(item.name) || "?",
        variant: item.variant,
        color: clamp(Number(item.color) || 0, 0, COLORS.length - 1),
        x: clamp(item.x, 6, 94),
        y: clamp(item.y, 12, 86),
        rot: clamp(Number(item.rot) || 0, -24, 24),
        scale: clamp(Number(item.scale) || 1, 0.85, 1.25),
        z: i + 1,
        date: typeof item.date === "string" ? item.date.slice(0, 8) : today(),
      }));
  } catch {
    return null;
  }
}

function SignWall() {
  const wallRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const zCounter = useRef(10);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);

  const [stickers, setStickers] = useState<Item[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [draft, setDraft] = useState("");
  const [variant, setVariant] = useState<Variant>("tag");
  const [color, setColor] = useState(0);
  const [error, setError] = useState(false);
  const [status, setStatus] = useState("");
  const [fresh, setFresh] = useState<string | null>(null);

  const reduceMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const saved = readSaved();
    const start =
      saved ?? STARTERS.map((item, i) => ({ ...item, id: uid(), z: i + 1 }));
    zCounter.current = start.length + 10;
    setStickers(start);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stickers));
    } catch {
      /* ignore storage errors */
    }
  }, [stickers, loaded]);

  /* ---------- scroll entrance ---------- */

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(`.${styles.hudTop} > *, .${styles.dock}`, {
          y: 28,
          autoAlpha: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: wallRef.current, start: "top 80%", once: true },
        });
      });

      return () => mm.revert();
    },
    { scope: wallRef }
  );

  /* ---------- slap animation ---------- */

  useEffect(() => {
    if (!fresh) return;
    const wall = wallRef.current;
    const el = wall?.querySelector<HTMLElement>(`[data-id="${fresh}"] .${styles.stk}`);
    setFresh(null);
    if (!wall || !el || reduceMotion()) return;

    const rot = Number(el.dataset.rot) || 0;
    const sc = Number(el.dataset.scale) || 1;

    gsap
      .timeline()
      .fromTo(
        el,
        { scale: sc * 2.4, rotation: rot + 18, autoAlpha: 0 },
        { scale: sc, rotation: rot, autoAlpha: 1, duration: 0.26, ease: "power4.in" }
      )
      .to(el, { scale: sc * 1.08, duration: 0.07, ease: "power1.out" })
      .to(el, { scale: sc, duration: 0.16, ease: "back.out(3)" });
  }, [fresh]);

  /* ---------- add / remove ---------- */

  const stick = (event: React.FormEvent) => {
    event.preventDefault();
    const name = cleanName(draft);

    if (!name) {
      setError(true);
      setStatus("Type your name first.");
      inputRef.current?.focus();
      return;
    }

    const item: Item = {
      id: uid(),
      name,
      variant,
      color,
      x: rand(18, 82),
      y: rand(26, 72),
      rot: rand(-14, 14),
      scale: rand(0.92, 1.16),
      z: ++zCounter.current,
      date: today(),
    };

    setStickers((prev) => [...prev.slice(-(MAX_STICKERS - 1)), item]);
    setFresh(item.id);
    setError(false);
    setDraft("");
    setStatus(`${name} tagged the wall.`);
    inputRef.current?.focus();
  };

  const remove = (id: string) => {
    setStickers((prev) => prev.filter((item) => item.id !== id));
    setStatus("Removed from wall.");
  };

  /* ---------- drag anywhere on the full-screen section ---------- */

  const toPercent = (event: React.PointerEvent) => {
    const rect = wallRef.current?.getBoundingClientRect();
    if (!rect) return null;
    return {
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    };
  };

  const onDown = (event: React.PointerEvent<HTMLElement>, item: Item) => {
    if (event.button !== 0) return;
    const p = toPercent(event);
    if (!p) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: item.id, dx: p.x - item.x, dy: p.y - item.y };
    const z = ++zCounter.current;
    setStickers((prev) => prev.map((s) => (s.id === item.id ? { ...s, z } : s)));
  };

  const onMove = (event: React.PointerEvent<HTMLElement>) => {
    const d = drag.current;
    const p = toPercent(event);
    if (!d || !p) return;

    setStickers((prev) =>
      prev.map((s) =>
        s.id === d.id
          ? { ...s, x: clamp(p.x - d.dx, 5, 95), y: clamp(p.y - d.dy, 10, 88) }
          : s
      )
    );
  };

  const onUp = () => {
    drag.current = null;
  };

  const onKey = (event: React.KeyboardEvent<HTMLElement>, item: Item) => {
    const step = event.shiftKey ? 5 : 2;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };

    if (moves[event.key]) {
      event.preventDefault();
      const [mx, my] = moves[event.key];
      setStickers((prev) =>
        prev.map((s) =>
          s.id === item.id
            ? { ...s, x: clamp(s.x + mx, 5, 95), y: clamp(s.y + my, 10, 88) }
            : s
        )
      );
    } else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      remove(item.id);
      inputRef.current?.focus();
    }
  };

  /* ---------- render one mark ---------- */

  const renderSticker = (item: Item) => {
    const tone = COLORS[item.color];
    const fs = Math.min(
      item.variant === "tag" ? 24 : 18,
      135 / Math.max(item.name.length, 1)
    );

    return (
      <div
        key={item.id}
        className={`${styles.pos} ${
          item.variant === "tag"
            ? styles.posTag
            : item.variant === "hello"
            ? styles.posHello
            : styles.posWas
        }`}
        data-id={item.id}
        style={
          {
            left: `${item.x}%`,
            top: `${item.y}%`,
            zIndex: item.z,
            "--bg": tone.bg,
            "--ink": tone.ink,
            "--fs": fs,
          } as React.CSSProperties
        }
        role="group"
        tabIndex={0}
        aria-label={`${item.name} (${item.variant}). Arrow keys move, Delete removes.`}
        onPointerDown={(e) => onDown(e, item)}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={(e) => onKey(e, item)}
      >
        <span
          className={styles.stk}
          data-rot={item.rot}
          data-scale={item.scale}
          style={{ transform: `rotate(${item.rot}deg) scale(${item.scale})` }}
        >
          {item.variant === "tag" && (
            <span className={styles.graffitiTag}>
              <span className={styles.graffitiName}>{item.name}</span>
              <span className={styles.graffitiDrip} aria-hidden="true">
                ✦ ’{item.date.slice(-2)}
              </span>
            </span>
          )}

          {item.variant === "hello" && (
            <span className={styles.slapTag}>
              <span className={styles.slapHead}>
                HELLO <small>// MY NAME IS</small>
              </span>
              <span className={styles.slapBody}>{item.name}</span>
            </span>
          )}

          {item.variant === "was" && (
            <span className={styles.wheatpaste}>
              <span className={styles.wpMeta}>
                <span>SIGN WALL</span>
                <span>{item.date}</span>
              </span>
              <span className={styles.wpName}>{item.name}</span>
              <span className={styles.wpSub}>WAS HERE // 00</span>
            </span>
          )}

          <button
            type="button"
            className={styles.peel}
            aria-label={`Remove ${item.name}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => remove(item.id)}
            tabIndex={-1}
          >
            ✕
          </button>
        </span>
      </div>
    );
  };

  return (
    <section className={styles.wall} id="sign-the-wall" ref={wallRef}>
      {/* Background wall textures & ghosted street scribbles */}
      <div className={styles.gridOverlay} aria-hidden="true" />
      <div className={styles.ghostLayer} aria-hidden="true">
        <span className={styles.ghost1}>LEAVE YOUR MARK</span>
        <span className={styles.ghost2}>ARTIZAANO // 2026</span>
        <span className={styles.ghost3}>NO RULES — JUST TAG</span>
      </div>

      {/* Top Editorial HUD */}
      <header className={styles.hudTop}>
        <div className={styles.titleBlock}>
          <span className={styles.eyebrow}>[ 04 // OPEN WALL ]</span>
          <h2>LEAVE YOUR MARK</h2>
        </div>

        <div className={styles.metaBlock}>
          <span>DRAG ANYWHERE TO ARRANGE</span>
          {stickers.length > 0 && (
            <button
              type="button"
              className={styles.clearBtn}
              onClick={() => {
                setStickers([]);
                setStatus("Wall wiped clean.");
              }}
            >
              WIPE WALL ({stickers.length})
            </button>
          )}
        </div>
      </header>

      {/* Live Stickers Canvas */}
      <div className={styles.canvas}>
        {stickers.length === 0 && (
          <p className={styles.empty}>BLANK WALL. BE THE FIRST TO TAG IT.</p>
        )}
        {stickers.map(renderSticker)}
      </div>

      {/* Floating Bottom Control Dock */}
      <form className={styles.dock} onSubmit={stick} noValidate>
        <div className={styles.dockInner}>
          <label className={styles.inputWrap}>
            <span className={styles.srOnly}>Your name or tag</span>
            <input
              ref={inputRef}
              className={`${styles.input} ${error ? styles.inputError : ""}`}
              type="text"
              value={draft}
              maxLength={MAX_NAME}
              placeholder={error ? "type a tag first!" : "write your tag..."}
              autoComplete="off"
              spellCheck={false}
              aria-invalid={error}
              onChange={(e) => {
                setDraft(e.target.value);
                if (error) setError(false);
              }}
            />
          </label>

          <div className={styles.controls}>
            <div className={styles.toggle} role="group" aria-label="Tag style">
              <button
                type="button"
                aria-pressed={variant === "tag"}
                onClick={() => setVariant("tag")}
              >
                Marker
              </button>
              <button
                type="button"
                aria-pressed={variant === "hello"}
                onClick={() => setVariant("hello")}
              >
                Slap
              </button>
              <button
                type="button"
                aria-pressed={variant === "was"}
                onClick={() => setVariant("was")}
              >
                Poster
              </button>
            </div>

            <div className={styles.swatches} role="group" aria-label="Color">
              {COLORS.map((tone, i) => (
                <button
                  key={tone.name}
                  type="button"
                  className={styles.swatch}
                  style={{ background: tone.bg }}
                  aria-label={tone.name}
                  aria-pressed={color === i}
                  onClick={() => setColor(i)}
                />
              ))}
            </div>

            <button type="submit" className={styles.stick}>
              TAG IT ↗
            </button>
          </div>
        </div>
      </form>

      <p className={styles.srOnly} role="status" aria-live="polite">
        {status}
      </p>
    </section>
  );
}

export default SignWall;