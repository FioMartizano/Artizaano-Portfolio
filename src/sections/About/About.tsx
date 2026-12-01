import { useEffect, useRef, useState } from "react";
import type {
    CSSProperties,
    KeyboardEvent as ReactKeyboardEvent,
    PointerEvent as ReactPointerEvent,
} from "react";

import { useGSAP, gsap } from "../../animations/gsap";

import styles from "./About.module.css";
import cardFront from "../../assets/images/ID_FRONT2.svg";
import cardBack from "../../assets/images/ID_BACK2.svg";
import sticker1 from "../../assets/images/stickers/sticker_1.png";
import sticker2 from "../../assets/images/stickers/sticker_2.png";
import sticker3 from "../../assets/images/stickers/sticker_3.png";
import sticker4 from "../../assets/images/stickers/sticker_4.png";
import sticker5 from "../../assets/images/stickers/sticker_5.png";
import subdiverse from "../../assets/images/subdiverse.png";

type AboutProps = {
    /** Card on the left, text on the right. */
    reverse?: boolean;
};

/** A rectangle as fractions (0 to 1) of the exported SVG artboard. */
type Bounds = { x: number; y: number; w: number; h: number };

const FULL: Bounds = { x: 0, y: 0, w: 1, h: 1 };

/* ================================
   WHAT I DO: EDIT THIS PART
   Click a card and its work opens on the right, in place of the
   business card.

   Images can be imported from src/assets (like the stickers below) or live
   in /public/showcase and be referenced as "/showcase/name.png". If a
   /public file is missing, the preview shows a dashed "add this file" box
   instead of breaking the page.

   Media types:
     { type: "image",       src, alt }                   one screenshot, never cropped
     { type: "cards",       images: [{ src, alt, x, y, w, rotate }] }   up to 3
     { type: "stickers",    images: [{ src, alt, x, y, w, rotate }] }   4 to 5
     { type: "type-motion", lines: ["..."], accent? }   typing animation
     { type: "figma",       url }                        live Figma embed (slow)
     { type: "video",       src, poster? }               looping, muted

   For "cards" and "stickers": x / y are the left / top edge and w is the
   width, all as a % of the preview box. rotate is the tilt in degrees and
   z is the stacking order (higher sits on top).
================================ */

type Placed = {
    src: string;
    alt: string;
    /** Left edge, % of the preview box */
    x: number;
    /** Top edge, % of the preview box */
    y: number;
    /** Width, % of the preview box */
    w: number;
    /** Tilt in degrees */
    rotate: number;
    /** Stacking order, higher sits on top (optional) */
    z?: number;
};

type Media =
    | { type: "image"; src: string; alt: string }
    | { type: "video"; src: string; poster?: string }
    | { type: "cards"; images: Placed[] }
    | { type: "stickers"; images: Placed[] }
    | { type: "type-motion"; lines: string[]; accent?: number }
    | { type: "figma"; url: string };

type Like = {
    title: string;
    note: string;
    caption: string;
    media: Media;
    link?: { href: string; label: string };
};

const likes: Like[] = [
    {
        title: "UI / UX DESIGN",
        note: "making interfaces feel obvious",
        caption:
            "A flow I designed in Figma, from rough wireframes to polished screens.",
        // Export up to 3 frames from Figma as PNG and drop them in
        // public/showcase (or import them from src/assets like the stickers).
        media: {
            type: "cards",
            images: [
                {
                    src: "/showcase/ui-1.png",
                    alt: "UI screen 1",
                    x: 2,
                    y: 10,
                    w: 54,
                    rotate: -6,
                    z: 1,
                },
                {
                    src: "/showcase/ui-2.png",
                    alt: "UI screen 2",
                    x: 44,
                    y: 2,
                    w: 54,
                    rotate: 6,
                    z: 2,
                },
                {
                    src: "/showcase/ui-3.png",
                    alt: "UI screen 3",
                    x: 24,
                    y: 38,
                    w: 54,
                    rotate: -2,
                    z: 3,
                },
            ],
        },
        // The live Figma file, one click away, without slowing the page down
        link: {
            href: "https://www.figma.com/proto/qjq8t65y85LOijSfQx6r6p/Subdiverse?node-id=26-73&p=f&t=SFFuZ9xbQmeCuMyT-1&scaling=scale-down&content-scaling=responsive&page-id=13%3A2&starting-point-node-id=26%3A73",
            label: "OPEN IN FIGMA",
        },
    },
    {
        title: "MOTION DESIGN",
        note: "tiny animations, big personality",
        caption: "Type that moves. Hover it and the letters dodge your cursor.",
        media: {
            type: "type-motion",
            lines: ["THIS IS", "WHAT I", "MEAN..."],
            accent: 2, // which line gets the highlight and the wave (0 = first)
        },
    },
    {
        title: "VISUAL BRANDING",
        note: "logos, stickers, whole identities",
        caption: "Stickers and identity pieces from my own brand, ARTIZAANO.",
        // 4 to 5 transparent PNGs. Move them around with x / y / w / rotate.
        media: {
            type: "stickers",
            images: [
                {
                    src: sticker1,
                    alt: "Artizaano sticker 1",
                    x: 3,
                    y: 2,
                    w: 30,
                    rotate: -9,
                    z: 2,
                },
                {
                    src: sticker2,
                    alt: "Artizaano sticker 2",
                    x: 35,
                    y: 0,
                    w: 30,
                    rotate: 5,
                    z: 3,
                },
                {
                    src: sticker3,
                    alt: "Artizaano sticker 3",
                    x: 67,
                    y: 4,
                    w: 30,
                    rotate: -6,
                    z: 1,
                },
                {
                    
                    // the "GEARED UP" one: bigger and in the middle
                    src: sticker4,
                    alt: "Artizaano sticker 4",
                    x: 20,
                    y: 40,   // was 52, a smaller number moves it up
                    w: 48,
                    rotate: -4,
                    z: 6,

                },
                {
                    src: sticker5,
                    alt: "Artizaano sticker 5",
                    x: 66,
                    y: 40,
                    w: 32,
                    rotate: 8,
                    z: 5,
                },
            ],
        },
    },
    {
        title: "WEB DESIGN",
        note: "building a community, one feature at a time",
        caption:
            "Subdiverse is a community-based web portal and real-time booking platform developed as our undergraduate capstone project. I contributed to its design and development, working across the frontend, backend, and Firebase integration.",
        media: {
            type: "image",
            src: subdiverse,
            alt: "Web project",
        },
        link: { href: "https://subdiverse.web.app", label: "VIEW PROJECT" },
    },
];

const REST_SHINE = 0.55;
const HOVER_SHINE = 0.95;

/** Degrees of rotation per pixel dragged. Higher = more sensitive. */
const DEG_PER_PX = 0.6;
/** How far the card keeps spinning after you let go (ms of momentum). */
const MOMENTUM_MS = 220;
/** Most a single fling can add, so it never spins out of control. */
const MAX_FLING = 360;

const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Finds where the visible artwork sits inside an SVG by drawing it to a
 * canvas and looking for the non-transparent pixels. This is what lets the
 * front and back cards match in size even when their artboards have
 * different amounts of empty space around the card.
 */
async function measureArtwork(
    src: string
): Promise<{ bounds: Bounds; ratio: number }> {
    const img = new Image();
    img.src = src;
    await img.decode();

    const nw = img.naturalWidth || 1;
    const nh = img.naturalHeight || 1;

    const W = 800;
    const H = Math.max(1, Math.round((W * nh) / nw));

    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return { bounds: FULL, ratio: nw / nh };

    ctx.drawImage(img, 0, 0, W, H);
    const { data } = ctx.getImageData(0, 0, W, H);

    let minX = W;
    let minY = H;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            if (data[(y * W + x) * 4 + 3] > 40) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }

    // Nothing visible found: fall back to the whole artboard
    if (maxX < 0) return { bounds: FULL, ratio: nw / nh };

    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;

    return {
        bounds: { x: minX / W, y: minY / H, w: bw / W, h: bh / H },
        ratio: bw / bh,
    };
}

/* ---------- Preview media ---------- */

function MissingFile({ src }: { src: string }) {
    return (
        <div className={styles.missing}>
            <span>
                ADD YOUR FILE
                <br />
                public{src}
            </span>
        </div>
    );
}

function PreviewImage({ src, alt }: { src: string; alt: string }) {
    const [failed, setFailed] = useState(false);

    if (failed) return <MissingFile src={src} />;

    return (
        <img
            src={src}
            alt={alt}
            draggable={false}
            onError={() => setFailed(true)}
        />
    );
}

function PreviewVideo({ src, poster }: { src: string; poster?: string }) {
    const [failed, setFailed] = useState(false);

    if (failed) return <MissingFile src={src} />;

    // Reduced motion: no autoplay, show controls instead
    const still = prefersReducedMotion();

    return (
        <video
            src={src}
            poster={poster}
            autoPlay={!still}
            controls={still}
            loop
            muted
            playsInline
            onError={() => setFailed(true)}
        />
    );
}

/**
 * A pile of stickers or screen cards at different angles. Each one
 * straightens and pops forward on hover.
 *
 * The outer box never moves (it only catches the pointer), and only the
 * inner layer tilts and scales. That is what keeps hovering steady: if the
 * box under your cursor moved, the hover would flicker on and off near its
 * edges.
 */
function Pile({
    images,
    variant,
}: {
    images: Placed[];
    variant: "stickers" | "cards";
}) {
    return (
        <div className={styles.pile}>
            {images.map((item, index) => (
                <div
                    className={`${styles.sticker} ${variant === "cards" ? styles.cardItem : ""
                        }`}
                    key={item.src}
                    style={
                        {
                            "--x": `${item.x}%`,
                            "--y": `${item.y}%`,
                            "--w": `${item.w}%`,
                            "--r": `${item.rotate}deg`,
                            "--z": item.z ?? index + 1,
                            "--i": index,
                        } as CSSProperties
                    }
                >
                    <div className={styles.stickerInner}>
                        <PreviewImage src={item.src} alt={item.alt} />
                    </div>
                </div>
            ))}
        </div>
    );
}

/**
 * Kinetic typography: the letters rise in, glitch once (same as the hero
 * wordmark), then the accent line waves. Hover and the letters dodge the
 * cursor from a good distance away. Click, tap or press Enter to replay.
 */
function TypeMotion({
    lines,
    accent,
}: {
    lines: string[];
    accent?: number;
}) {
    const stageRef = useRef<HTMLDivElement>(null);
    const replayRef = useRef<(() => void) | null>(null);
    const timelineRef = useRef<gsap.core.Timeline | null>(null);
    const waveRef = useRef<gsap.core.Tween | null>(null);

    const accentLine = accent ?? lines.length - 1;

    useGSAP(
        () => {
            const stage = stageRef.current;
            if (!stage) return;

            // Reduced motion: the text just sits there, fully visible
            if (prefersReducedMotion()) return;

            const q = gsap.utils.selector(stage);
            const inner = q(`.${styles.tmInner}`);
            const accentInner = q(`.${styles.tmAccent} .${styles.tmInner}`);
            const text = q(`.${styles.tmText}`);

            const play = () => {
                timelineRef.current?.kill();
                waveRef.current?.kill();

                gsap.set(inner, {
                    y: 70,
                    autoAlpha: 0,
                    rotateX: -70,
                    filter: "blur(8px)",
                });

                timelineRef.current = gsap
                    .timeline({ delay: 0.5 })
                    // letters rise in one by one
                    .to(inner, {
                        y: 0,
                        autoAlpha: 1,
                        rotateX: 0,
                        filter: "blur(0px)",
                        duration: 0.8,
                        stagger: 0.04,
                        ease: "power4.out",
                    })
                    // short glitch, like the hero
                    .to(text, {
                        x: -3,
                        skewX: -8,
                        textShadow: "3px 0 #6D35F2, -3px 0 #C8FF32",
                        duration: 0.06,
                        repeat: 3,
                        yoyo: true,
                        ease: "none",
                    })
                    .to(text, {
                        x: 0,
                        skewX: 0,
                        textShadow: "none",
                        duration: 0.15,
                        ease: "power2.out",
                    })
                    // then the highlighted line waves forever
                    .call(() => {
                        waveRef.current = gsap.to(accentInner, {
                            y: -12,
                            duration: 0.5,
                            ease: "sine.inOut",
                            repeat: -1,
                            yoyo: true,
                            stagger: 0.07,
                        });
                    });
            };

            replayRef.current = play;
            play();

            return () => {
                timelineRef.current?.kill();
                waveRef.current?.kill();
                replayRef.current = null;
            };
        },
        { scope: stageRef, dependencies: [lines.join("|"), accentLine] }
    );

    // Letters dodge the cursor. The reach scales with the size of the piece,
    // so you do not have to hover right on a letter to make them move.
    const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (prefersReducedMotion()) return;

        const stage = stageRef.current;
        if (!stage) return;

        const radius = Math.max(160, stage.clientWidth * 0.4);
        const maxPush = 70;

        stage
            .querySelectorAll<HTMLElement>(`.${styles.tmLetter}`)
            .forEach((el) => {
                const rect = el.getBoundingClientRect();
                const dx = rect.left + rect.width / 2 - event.clientX;
                const dy = rect.top + rect.height / 2 - event.clientY;
                const dist = Math.hypot(dx, dy);

                if (dist < radius) {
                    const push = (1 - dist / radius) * maxPush;

                    gsap.to(el, {
                        x: (dx / (dist || 1)) * push,
                        y: (dy / (dist || 1)) * push,
                        rotation: (dx / (dist || 1)) * push * 0.3,
                        duration: 0.35,
                        ease: "power3.out",
                        overwrite: "auto",
                    });
                } else if (
                    gsap.getProperty(el, "x") !== 0 ||
                    gsap.getProperty(el, "y") !== 0
                ) {
                    gsap.to(el, {
                        x: 0,
                        y: 0,
                        rotation: 0,
                        duration: 0.7,
                        ease: "elastic.out(1, 0.5)",
                        overwrite: "auto",
                    });
                }
            });
    };

    const handlePointerLeave = () => {
        const stage = stageRef.current;
        if (!stage) return;

        gsap.to(stage.querySelectorAll(`.${styles.tmLetter}`), {
            x: 0,
            y: 0,
            rotation: 0,
            duration: 0.7,
            ease: "elastic.out(1, 0.5)",
            overwrite: "auto",
        });
    };

    const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            replayRef.current?.();
        }
    };

    return (
        <div
            className={styles.tmStage}
            ref={stageRef}
            role="button"
            tabIndex={0}
            aria-label={`${lines.join(" ")}. Press to replay the animation.`}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            onClick={() => replayRef.current?.()}
            onKeyDown={handleKeyDown}
        >
            <div className={styles.tmText} aria-hidden="true">
                {lines.map((line, lineIndex) => (
                    <div
                        className={`${styles.tmLine} ${lineIndex === accentLine ? styles.tmAccent : ""
                            }`}
                        key={lineIndex}
                    >
                        {Array.from(line).map((char, charIndex) =>
                            char === " " ? (
                                <span className={styles.tmSpace} key={charIndex} />
                            ) : (
                                <span className={styles.tmLetter} key={charIndex}>
                                    <span className={styles.tmInner}>{char}</span>
                                </span>
                            )
                        )}
                    </div>
                ))}
            </div>

            <span className={styles.tmHint} aria-hidden="true">
                HOVER ME / CLICK TO REPLAY
            </span>
        </div>
    );
}

function PreviewMedia({ media }: { media: Media }) {
    switch (media.type) {
        case "image":
            return <PreviewImage src={media.src} alt={media.alt} />;

        case "video":
            return <PreviewVideo src={media.src} poster={media.poster} />;

        case "cards":
            return <Pile images={media.images} variant="cards" />;

        case "stickers":
            return <Pile images={media.images} variant="stickers" />;

        case "type-motion":
            return <TypeMotion lines={media.lines} accent={media.accent} />;

        case "figma":
            return (
                <iframe
                    title="Figma design"
                    src={`https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(
                        media.url
                    )}`}
                    allowFullScreen
                    loading="lazy"
                />
            );
    }
}

/* ---------- Business card face ---------- */

function Face({
    src,
    className,
    bounds,
}: {
    src: string;
    className: string;
    bounds: Bounds;
}) {
    // Stretch the artboard so the visible card exactly fills this face.
    const innerStyle: CSSProperties = {
        width: `${100 / bounds.w}%`,
        height: `${100 / bounds.h}%`,
        left: `${-(bounds.x / bounds.w) * 100}%`,
        top: `${-(bounds.y / bounds.h) * 100}%`,
    };

    // The foil layers are masked to the card's own shape, so the shine never
    // spills outside it.
    const mask = `url("${src}")`;
    const maskStyle: CSSProperties = {
        WebkitMaskImage: mask,
        maskImage: mask,
    };

    return (
        <div className={`${styles.face} ${className}`}>
            <div className={styles.faceInner} style={innerStyle}>
                <img className={styles.faceImg} src={src} alt="" draggable={false} />
                <div className={styles.foil} style={maskStyle} aria-hidden="true" />
                <div className={styles.pearl} style={maskStyle} aria-hidden="true" />
                <div className={styles.glare} style={maskStyle} aria-hidden="true" />
            </div>
        </div>
    );
}

function About({ reverse = false }: AboutProps) {
    const sectionRef = useRef<HTMLElement>(null);
    const cardWrapRef = useRef<HTMLDivElement>(null);
    const holoRef = useRef<HTMLDivElement>(null);
    const tiltRef = useRef<HTMLDivElement>(null);
    const flipRef = useRef<HTMLDivElement>(null);
    const swapRef = useRef<HTMLDivElement>(null);
    const showcaseRef = useRef<HTMLDivElement>(null);

    const tiltTo = useRef<{
        rx: (value: number) => void;
        ry: (value: number) => void;
    } | null>(null);

    const hovering = useRef(false);
    const wiggled = useRef(false);
    const showingBack = useRef(false);
    const firstSwap = useRef(true);

    // The card's current rotation in degrees. GSAP tweens this object and the
    // transform is written by hand, so the order is always "tilt up/down, then
    // turn left/right". That keeps dragging feel the same on both faces.
    const rot = useRef({ x: 0, y: 0 });

    // Drag bookkeeping
    const drag = useRef({
        active: false,
        pointerId: -1,
        startX: 0,
        startY: 0,
        startRotX: 0,
        startRotY: 0,
        lastX: 0,
        lastY: 0,
        lastT: 0,
        vx: 0, // px per ms
        vy: 0,
    });

    const [flipped, setFlipped] = useState(false);

    // Which "what I do" card is open (null = the business card is showing)
    const [active, setActive] = useState<number | null>(null);

    // Which card's work is mounted on the right. It lags behind `active` so
    // the content stays on screen while it fades out.
    const [shown, setShown] = useState<number | null>(null);

    // Measured artwork, so front and back match in size
    const [fit, setFit] = useState<{
        front: Bounds;
        back: Bounds;
        ratio: number;
    } | null>(null);

    useEffect(() => {
        let cancelled = false;

        Promise.all([measureArtwork(cardFront), measureArtwork(cardBack)])
            .then(([front, back]) => {
                if (cancelled) return;
                setFit({ front: front.bounds, back: back.bounds, ratio: front.ratio });
            })
            .catch(() => {
                /* keep the full-artboard fallback */
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const applyRotation = () => {
        const flip = flipRef.current;
        if (!flip) return;
        flip.style.transform = `rotateX(${rot.current.x}deg) rotateY(${rot.current.y}deg)`;
    };

    // Keep the label and aria text in sync with the visible face
    const updateFace = () => {
        const rx = (rot.current.x * Math.PI) / 180;
        const ry = (rot.current.y * Math.PI) / 180;
        const back = Math.cos(rx) * Math.cos(ry) < 0;

        if (back !== showingBack.current) {
            showingBack.current = back;
            setFlipped(back);
        }
    };

    // Spring to a resting angle on both axes
    const rotateTo = (x: number, y: number) => {
        gsap.to(rot.current, {
            x,
            y,
            duration: prefersReducedMotion() ? 0 : 0.9,
            ease: "back.out(1.4)",
            overwrite: true,
            onUpdate: () => {
                applyRotation();
                updateFace();
            },
        });
    };

    // Rest on the nearest face
    const snapNearest = (x: number, y: number) =>
        rotateTo(Math.round(x / 180) * 180, Math.round(y / 180) * 180);

    // Move the foil light under the pointer
    const moveLight = (x: number, y: number) => {
        gsap.to(holoRef.current, {
            "--hx": `${x * 100}%`,
            "--hy": `${y * 100}%`,
            "--shine": HOVER_SHINE,
            duration: 0.4,
            ease: "power3.out",
            overwrite: "auto",
        });
    };

    const resetLight = () => {
        hovering.current = false;

        tiltTo.current?.rx(0);
        tiltTo.current?.ry(0);

        gsap.to(holoRef.current, {
            "--shine": REST_SHINE,
            duration: 0.8,
            ease: "power3.out",
            overwrite: "auto",
        });
    };

    // ---- Drag to rotate, in any direction ----

    const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;

        // Stop any spring or intro wiggle that is still running
        gsap.killTweensOf(rot.current);

        const d = drag.current;
        d.active = true;
        d.pointerId = event.pointerId;
        d.startX = event.clientX;
        d.startY = event.clientY;
        d.startRotX = rot.current.x;
        d.startRotY = rot.current.y;
        d.lastX = event.clientX;
        d.lastY = event.clientY;
        d.lastT = performance.now();
        d.vx = 0;
        d.vy = 0;

        wiggled.current = true; // they found it, no need to hint any more
        hovering.current = true;

        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.dataset.dragging = "true";
    };

    const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
        const d = drag.current;
        const rect = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        if (d.active && event.pointerId === d.pointerId) {
            // Left / right turns the card, up / down tips it over
            rot.current.y = d.startRotY + (event.clientX - d.startX) * DEG_PER_PX;
            rot.current.x = d.startRotX - (event.clientY - d.startY) * DEG_PER_PX;

            applyRotation();
            updateFace();

            // Track speed so the card can keep spinning after release
            const now = performance.now();
            const dt = now - d.lastT;
            if (dt > 0) {
                d.vx = d.vx * 0.6 + ((event.clientX - d.lastX) / dt) * 0.4;
                d.vy = d.vy * 0.6 + ((event.clientY - d.lastY) / dt) * 0.4;
            }
            d.lastX = event.clientX;
            d.lastY = event.clientY;
            d.lastT = now;

            moveLight(x, y);
            return;
        }

        // Plain mouse hover: small tilt and light follow
        if (event.pointerType !== "mouse" || prefersReducedMotion()) return;

        hovering.current = true;
        tiltTo.current?.rx((0.5 - y) * 16);
        tiltTo.current?.ry((x - 0.5) * 22);
        moveLight(x, y);
    };

    const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
        const d = drag.current;
        if (!d.active || event.pointerId !== d.pointerId) return;

        d.active = false;
        delete event.currentTarget.dataset.dragging;

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }

        // If the pointer rested before release, there is no momentum
        const idle = performance.now() - d.lastT > 80;
        const vx = idle ? 0 : d.vx;
        const vy = idle ? 0 : d.vy;

        const clamp = (value: number) =>
            Math.max(-MAX_FLING, Math.min(MAX_FLING, value));

        snapNearest(
            rot.current.x - clamp(vy * DEG_PER_PX * MOMENTUM_MS),
            rot.current.y + clamp(vx * DEG_PER_PX * MOMENTUM_MS)
        );

        // Touch has no hover, so settle the light right away
        if (event.pointerType !== "mouse") resetLight();
    };

    const handlePointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
        // While dragging, pointer capture keeps the events coming
        if (drag.current.active) return;
        if (event.pointerType === "mouse") resetLight();
    };

    // Double-click or double-tap: stand the card back up, front facing
    const handleDoubleClick = () => {
        rotateTo(
            Math.round(rot.current.x / 360) * 360,
            Math.round(rot.current.y / 360) * 360
        );
    };

    // Keyboard: arrows flip the card, Enter or Space turn it over
    const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
        const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter", " "];
        if (!keys.includes(event.key)) return;

        event.preventDefault();

        const x = Math.round(rot.current.x / 180) * 180;
        const y = Math.round(rot.current.y / 180) * 180;

        if (event.key === "ArrowLeft") rotateTo(x, y - 180);
        else if (event.key === "ArrowUp") rotateTo(x + 180, y);
        else if (event.key === "ArrowDown") rotateTo(x - 180, y);
        else rotateTo(x, y + 180);
    };

    // ---- "What I do" cards ----

    // Click a card to open it; click it again to go back to the business card
    const handleSelect = (index: number) => {
        const next = active === index ? null : index;

        setActive(next);
        if (next !== null) setShown(next);
    };

    const handleSectionKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
        if (event.key === "Escape") setActive(null);
    };

    // Swap the business card and the work preview on the right
    useGSAP(
        () => {
            // Skip the first run: the page starts on the business card
            if (firstSwap.current) {
                firstSwap.current = false;
                return;
            }

            const swap = swapRef.current;
            const showcase = showcaseRef.current;
            if (!swap || !showcase) return;

            const speed = prefersReducedMotion() ? 0 : 1;

            // Back to the business card
            if (active === null) {
                gsap.to(showcase, {
                    autoAlpha: 0,
                    y: 16,
                    scale: 0.96,
                    duration: 0.3 * speed,
                    overwrite: "auto",
                    onComplete: () => setShown(null), // unmount the finished piece
                });
                gsap.to(swap, {
                    autoAlpha: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.55 * speed,
                    delay: 0.2 * speed,
                    ease: "power3.out",
                    overwrite: "auto",
                });
                return;
            }

            // Show the work, tuck the business card away
            gsap.to(swap, {
                autoAlpha: 0,
                y: -16,
                scale: 0.94,
                duration: 0.3 * speed,
                overwrite: "auto",
            });
            gsap.to(showcase, {
                autoAlpha: 1,
                y: 0,
                scale: 1,
                duration: 0.55 * speed,
                delay: 0.15 * speed,
                ease: "power3.out",
                overwrite: "auto",
            });

            // New content slides in, also when jumping between two cards
            gsap.fromTo(
                `.${styles.showcaseBody}`,
                { autoAlpha: 0, y: 14 },
                {
                    autoAlpha: 1,
                    y: 0,
                    duration: 0.5 * speed,
                    delay: 0.2 * speed,
                    ease: "power3.out",
                }
            );
        },
        { scope: sectionRef, dependencies: [active] }
    );

    useGSAP(
        () => {
            const section = sectionRef.current;
            const tilt = tiltRef.current;
            const holo = holoRef.current;
            const cardWrap = cardWrapRef.current;
            if (!section || !tilt || !holo || !cardWrap) return;

            tiltTo.current = {
                rx: gsap.quickTo(tilt, "rotationX", {
                    duration: 0.5,
                    ease: "power3.out",
                }),
                ry: gsap.quickTo(tilt, "rotationY", {
                    duration: 0.5,
                    ease: "power3.out",
                }),
            };

            const q = gsap.utils.selector(section);
            const mm = gsap.matchMedia();

            // Reduced motion: everything stays visible and still (see the CSS).
            mm.add("(prefers-reduced-motion: no-preference)", () => {
                const reveals = q(`.${styles.reveal}`);
                const side = reverse ? -1 : 1;

                // Small teaser so people know the card can be dragged
                const wiggle = () => {
                    if (wiggled.current || drag.current.active) return;
                    wiggled.current = true;

                    const onUpdate = () => {
                        applyRotation();
                        updateFace();
                    };

                    gsap
                        .timeline()
                        .to(rot.current, {
                            y: -26,
                            x: 8,
                            duration: 0.5,
                            ease: "power2.out",
                            onUpdate,
                        })
                        .to(rot.current, {
                            y: 0,
                            x: 0,
                            duration: 1.2,
                            ease: "elastic.out(1, 0.45)",
                            onUpdate,
                        });
                };

                // Start state
                gsap.set(reveals, { autoAlpha: 0, y: 36 });
                gsap.set(cardWrap, {
                    autoAlpha: 0,
                    x: 90 * side,
                    rotate: 8 * side,
                    scale: 0.88,
                });

                // Scroll entrance: text rises in, card slaps in from the side
                gsap
                    .timeline({
                        scrollTrigger: {
                            trigger: section,
                            start: "top 65%",
                            toggleActions: "play none none reverse",
                        },
                    })
                    .to(reveals, {
                        autoAlpha: 1,
                        y: 0,
                        duration: 0.8,
                        stagger: 0.1,
                        ease: "power3.out",
                    })
                    .to(
                        cardWrap,
                        {
                            autoAlpha: 1,
                            x: 0,
                            rotate: 0,
                            scale: 1,
                            duration: 1,
                            ease: "back.out(1.5)",
                        },
                        0.15
                    )
                    .call(wiggle);

                // Idle shine: the foil light drifts across the card by itself,
                // so touch screens get the shimmer too.
                const idle = { p: 0 };
                gsap.set(holo, { "--shine": REST_SHINE });

                gsap.to(idle, {
                    p: 1,
                    duration: 3.6,
                    repeat: -1,
                    yoyo: true,
                    ease: "sine.inOut",
                    onUpdate: () => {
                        if (hovering.current) return;
                        holo.style.setProperty("--hx", `${15 + 70 * idle.p}%`);
                        holo.style.setProperty("--hy", `${30 + 35 * idle.p}%`);
                    },
                });
            });

            return () => mm.revert();
        },
        { scope: sectionRef, dependencies: [reverse] }
    );

    // Keeps the last opened work on screen while it fades out
    const current = shown === null ? null : likes[shown];

    const mediaType = current?.media.type;

    const frameClass = [
        styles.frame,
        // piles sit loose, with a glow behind them and room to pop past the edge
        mediaType === "stickers" || mediaType === "cards"
            ? styles.frameLoose
            : "",
        // screenshots keep their own shape instead of being cropped
        mediaType === "image" ? styles.frameImage : "",
        mediaType === "type-motion" ? styles.frameStage : "",
    ]
        .filter(Boolean)
        .join(" ");

    const isExternal = (href: string) => /^https?:\/\//.test(href);

    return (
        <section
            id="about"
            ref={sectionRef}
            className={`${styles.about} ${reverse ? styles.reverse : ""}`}
            aria-labelledby="about-title"
            onKeyDown={handleSectionKeyDown}
        >
            {/* TEXT */}
            <div className={styles.text}>
                <p className={`${styles.eyebrow} ${styles.reveal}`}>ABOUT ME</p>

                <h2 id="about-title" className={`${styles.title} ${styles.reveal}`}>
                    HI, I'M FIONA.
                    <br />
                    I MAKE THE WEB <span className={styles.hl}>LOOK</span> AND{" "}
                    <span className={styles.hl}>MOVE</span> GOOD.
                </h2>

                <p className={`${styles.body} ${styles.reveal}`}>
                    I'm a Cavite-based designer and developer who can't leave a pixel
                    alone. I love the whole loop: sketching an idea, shaping it into a
                    clean interface, giving it a little motion, and then actually
                    building it.
                </p>

                <ul className={`${styles.likes} ${styles.reveal}`}>
                    {likes.map((item, index) => (
                        <li key={item.title}>
                            <button
                                type="button"
                                className={styles.like}
                                aria-pressed={active === index}
                                onClick={() => handleSelect(index)}
                            >
                                <span className={styles.likeIndex} aria-hidden="true">
                                    0{index + 1}
                                </span>
                                <span className={styles.likeTitle}>{item.title}</span>
                                <span className={styles.likeNote}>{item.note}</span>
                            </button>
                        </li>
                    ))}
                </ul>

                <p className={`${styles.chipHint} ${styles.reveal}`}>
                    {active === null
                        ? "CLICK A CARD TO SEE MY WORK"
                        : "CLICK IT AGAIN, OR PRESS ESC, TO SEE THE CARD"}
                </p>
            </div>

            {/* RIGHT SIDE: the business card, or the work of the opened card */}
            <div className={styles.cardSide}>
                {/* WORK PREVIEW: sits in the same spot as the business card */}
                <div
                    className={styles.showcase}
                    ref={showcaseRef}
                    role="region"
                    aria-label={current ? `${current.title} preview` : "Work preview"}
                >
                    {current && shown !== null && (
                        <div className={styles.showcaseBody} key={shown}>
                            <div className={frameClass}>
                                <PreviewMedia media={current.media} />
                            </div>

                            <p className={styles.showcaseText}>{current.caption}</p>

                            {current.link && (
                                <a
                                    className={styles.showcaseLink}
                                    href={current.link.href}
                                    {...(isExternal(current.link.href)
                                        ? { target: "_blank", rel: "noopener noreferrer" }
                                        : {})}
                                >
                                    {current.link.label} →
                                </a>
                            )}

                            <button
                                type="button"
                                className={styles.backBtn}
                                onClick={() => setActive(null)}
                            >
                                ← BACK TO CARD
                            </button>
                        </div>
                    )}
                </div>

                {/* BUSINESS CARD */}
                <div className={styles.cardWrap} ref={cardWrapRef}>
                    <div className={styles.swap} ref={swapRef}>
                        <div className={styles.holo} ref={holoRef}>
                            <div
                                className={styles.cardBtn}
                                style={fit ? { aspectRatio: fit.ratio } : undefined}
                                role="group"
                                tabIndex={0}
                                aria-label={`Business card, showing the ${flipped ? "back" : "front"
                                    }. Drag to rotate it in any direction, or use the arrow keys to flip it.`}
                                onPointerDown={handlePointerDown}
                                onPointerMove={handlePointerMove}
                                onPointerUp={handlePointerUp}
                                onPointerCancel={handlePointerUp}
                                onPointerLeave={handlePointerLeave}
                                onDoubleClick={handleDoubleClick}
                                onKeyDown={handleKeyDown}
                            >
                                <div className={styles.tilt} ref={tiltRef}>
                                    <div className={styles.flip} ref={flipRef}>
                                        <Face
                                            src={cardFront}
                                            className={styles.front}
                                            bounds={fit?.front ?? FULL}
                                        />
                                        <Face
                                            src={cardBack}
                                            className={styles.back}
                                            bounds={fit?.back ?? FULL}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <p className={`${styles.hint} ${styles.reveal}`}>
                            {flipped ? "BACK" : "FRONT"} / DRAG ME
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default About;