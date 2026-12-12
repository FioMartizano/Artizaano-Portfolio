import { useRef } from "react";
import { Link } from "react-router-dom";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useGSAP, gsap } from "../../animations/gsap";
import styles from "./Archive.module.css";

// Change these to match your file names
import ar1 from "../../assets/images/archive/ar1.png";
import ar2 from "../../assets/images/archive/ar2.png";
import ar3 from "../../assets/images/archive/ar3.png";
import ar4 from "../../assets/images/archive/ar4.png";
import ar5 from "../../assets/images/archive/ar5.png";
import ar6 from "../../assets/images/archive/ar6.png";

gsap.registerPlugin(ScrollTrigger);

// Where "See Works" goes
const SEE_WORKS_PATH = "/archives";

// Optional extras: import yours above, then add them here,
// e.g. { logo, title, back }
const extras: { logo?: string; title?: string; back?: string } = {};

// ar1 is top left, ar6 is bottom right
const stamps = [
    { image: ar1, tilt: -5 },
    { image: ar2, tilt: 3 },
    { image: ar3, tilt: -3 },
    { image: ar4, tilt: 7 },
    { image: ar5, tilt: -4 },
    { image: ar6, tilt: 5 },
];

type Shape = "squiggle" | "zigzag" | "star" | "flower" | "bolt" | "arc" | "dot";

// x and y are percentages of the title area
const confetti: {
    shape: Shape;
    x: number;
    y: number;
    size: number;
    color: string;
}[] = [
        { shape: "squiggle", x: 7, y: 28, size: 52, color: "#ffd23f" },
        { shape: "zigzag", x: 17, y: 38, size: 44, color: "#3b6fe0" },
        { shape: "arc", x: 6, y: 63, size: 38, color: "#ff4d3d" },
        { shape: "flower", x: 13, y: 86, size: 34, color: "#6d35f2" },
        { shape: "dot", x: 22, y: 70, size: 12, color: "#c8ff2e" },
        { shape: "star", x: 81, y: 33, size: 34, color: "#ffb020" },
        { shape: "squiggle", x: 84, y: 54, size: 46, color: "#8b5cf6" },
        { shape: "bolt", x: 93, y: 60, size: 42, color: "#c8ff2e" },
        { shape: "flower", x: 79, y: 81, size: 32, color: "#ff6a2b" },
        { shape: "arc", x: 71, y: 85, size: 24, color: "#ff2d6f" },
        { shape: "star", x: 88, y: 88, size: 20, color: "#d65cff" },
    ];

const paths: Record<Shape, string> = {
    squiggle: "M3 15 Q7 5 11 12 T19 12 T27 9",
    zigzag: "M9 3h10l-4 8h8l-5 15h-9l4-10H6z",
    star: "M15 1l3.5 10.500L29 15l-10.500 3.500L15 29l-3.500-10.500L1 15l10.500-3.500z",
    flower: "M15 3v24M3 15h24M6.500 6.500l17 17M23.500 6.500l-17 17",
    bolt: "M18 1L5 17h8l-2 12 14-18h-9z",
    arc: "M5 22C5 8 21 4 26 13",
    dot: "M15 5a10 10 0 1 0 .1 0z",
};

const stroked: Shape[] = ["squiggle", "flower", "arc"];

function Stamp({ image, tilt, number }: { image: string; tilt: number; number: number }) {
    const flipperRef = useRef<HTMLDivElement>(null);
    const drag = useRef<{ x: number; start: number; lastX: number; speed: number } | null>(null);

    // Optional: one shared back design for all stamps
    const back = extras.back;

    const getRotation = () => Number(gsap.getProperty(flipperRef.current, "rotationY"));

    const settle = (angle: number) => {
        gsap.to(flipperRef.current, {
            rotationY: Math.round(angle / 180) * 180,
            duration: 0.9,
            ease: "back.out(1.4)",
            overwrite: true,
        });
    };

    const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        gsap.killTweensOf(flipperRef.current);
        drag.current = { x: event.clientX, start: getRotation(), lastX: event.clientX, speed: 0 };
    };

    const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        // The glare follows the mouse
        const box = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty("--mx", `${((event.clientX - box.left) / box.width) * 100}%`);
        event.currentTarget.style.setProperty("--my", `${((event.clientY - box.top) / box.height) * 100}%`);

        const state = drag.current;
        if (!state) return;
        state.speed = event.clientX - state.lastX;
        state.lastX = event.clientX;
        gsap.set(flipperRef.current, {
            rotationY: state.start + (event.clientX - state.x) * 1.2,
        });
    };

    // A fast flick carries the stamp further before it lands on a side
    const onPointerEnd = () => {
        const state = drag.current;
        if (!state) return;
        drag.current = null;
        settle(getRotation() + state.speed * 8);
    };

    const onKeyDown = (event: React.KeyboardEvent) => {
        if (!["Enter", " ", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        settle(getRotation() + (event.key === "ArrowLeft" ? -180 : 180));
    };

    return (
        <div
            className={styles.stamp}
            style={{ "--tilt": `${tilt}deg` } as React.CSSProperties}
            role="button"
            tabIndex={0}
            aria-label={`Rotate archive artwork ${number}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onKeyDown={onKeyDown}
        >
            <div className={styles.flipper} ref={flipperRef}>
                <div className={styles.front}>
                    <img src={image} alt={`Archive artwork ${number}`} draggable={false}
                        // re-measure the scroll effects once the image has its real height
                        onLoad={() => ScrollTrigger.refresh()}
                    />

                    <span
                        className={styles.shine}
                        aria-hidden="true"
                        style={{
                            maskImage: `url("${image}")`,
                            WebkitMaskImage: `url("${image}")`,
                            // stamps take turns shining
                            "--delay": `${number * 0.45}s`,
                        } as React.CSSProperties}
                    />
                </div>

                <div
                    className={styles.back}
                    aria-hidden="true"
                    // Cuts the back to the same jagged outline as the front
                    style={
                        !back
                            ? { maskImage: `url("${image}")`, WebkitMaskImage: `url("${image}")` }
                            : undefined
                    }
                >
                    {back ? (
                        <img src={back} alt="" draggable={false} />
                    ) : (
                        <span>
                            ARCHIVE
                            <strong>{String(number).padStart(3, "0")}</strong>
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}

function Archive() {
    const sectionRef = useRef<HTMLElement>(null);

    useGSAP(
        () => {
            const section = sectionRef.current;
            if (!section) return;

            const mm = gsap.matchMedia();

            mm.add("(prefers-reduced-motion: no-preference)", () => {
                const header = `.${styles.header}`;

                gsap.from(`.${styles.reveal}`, {
                    y: 46,
                    autoAlpha: 0,
                    duration: 0.8,
                    stagger: 0.12,
                    ease: "power3.out",
                    scrollTrigger: { trigger: header, start: "top 75%", once: true },
                });

                gsap.from(`.${styles.confetti}`, {
                    scale: 0,
                    rotation: -90,
                    duration: 0.7,
                    stagger: 0.05,
                    ease: "back.out(2)",
                    scrollTrigger: { trigger: header, start: "top 70%", once: true },
                });

                // Idle float on the inner svg, so it never fights the pop-in above
                gsap.utils
                    .toArray<SVGElement>(`.${styles.confetti} svg`)
                    .forEach((shape, i) => {
                        gsap.to(shape, {
                            y: i % 2 ? 8 : -8,
                            rotation: i % 2 ? 10 : -10,
                            duration: 1.6 + (i % 3) * 0.4,
                            ease: "sine.inOut",
                            yoyo: true,
                            repeat: -1,
                        });
                    });

                // PARALLAX: each stamp drifts at its own speed while you scroll.
                // Bigger number = travels further.
                const speeds = [40, 100, 65, 55, 115, 80];

                gsap.utils.toArray<HTMLElement>(`.${styles.drift}`).forEach((item, i) => {
                    gsap.fromTo(
                        item,
                        { y: speeds[i], rotation: i % 2 ? 4 : -4 },
                        {
                            y: -speeds[i],
                            rotation: i % 2 ? -4 : 4,
                            ease: "none",
                            scrollTrigger: {
                                trigger: `.${styles.stamps}`,
                                start: "top bottom",
                                end: "bottom top",
                                scrub: 1,
                            },
                        }
                    );
                });

                // FLOATING: a slow bob, out of step with each other
                gsap.utils.toArray<HTMLElement>(`.${styles.float}`).forEach((item, i) => {
                    gsap.fromTo(
                        item,
                        { y: -9, rotation: -1.5 },
                        {
                            y: 9,
                            rotation: 1.5,
                            duration: 2.2 + (i % 3) * 0.5,
                            ease: "sine.inOut",
                            yoyo: true,
                            repeat: -1,
                        }
                    ).progress((i * 0.37) % 1);
                });

                // Confetti moves further than the title, for depth
                gsap.utils.toArray<HTMLElement>(`.${styles.confetti}`).forEach((item, i) => {
                    gsap.to(item, {
                        y: -(60 + (i % 4) * 50),
                        ease: "none",
                        scrollTrigger: {
                            trigger: `.${styles.header}`,
                            start: "top 60%",
                            end: "bottom top",
                            scrub: 1,
                        },
                    });
                });

                // Stamps get "slapped" onto the page
                gsap.from(`.${styles.slot}`, {
                    y: 90,
                    scale: 1.25,
                    autoAlpha: 0,
                    duration: 0.7,
                    stagger: 0.1,
                    ease: "back.out(1.6)",
                    scrollTrigger: {
                        trigger: `.${styles.stamps}`,
                        start: "top 80%",
                        once: true,
                    },
                });
            });

            return () => {
                mm.revert();
            };
        },
        { scope: sectionRef }
    );

    const { logo, title } = extras;

    return (
        <section className={styles.archive} id="archive" ref={sectionRef}>
            <header className={styles.header}>
                {confetti.map((item, i) => (
                    <span
                        className={styles.confetti}
                        key={i}
                        aria-hidden="true"
                        style={{
                            left: `${item.x}%`,
                            top: `${item.y}%`,
                            width: `clamp(${item.size * 0.5}px, ${item.size / 12}vw, ${item.size}px)`,
                            color: item.color,
                        }}
                    >
                        <svg
                            viewBox="0 0 30 30"
                            fill={stroked.includes(item.shape) ? "none" : "currentColor"}
                            stroke={stroked.includes(item.shape) ? "currentColor" : "none"}
                            strokeWidth="5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d={paths[item.shape]} />
                        </svg>
                    </span>
                ))}

                {logo && (
                    <img className={`${styles.logo} ${styles.reveal}`} src={logo} alt="" />
                )}

                <h2 className={styles.reveal}>
                    {title ? (
                        <img className={styles.titleImage} src={title} alt="Artizaano Archive" />
                    ) : (
                        <>
                            <span className={styles.wordmark}>ARTIZAANO</span>
                            <span className={styles.script}>ARCHIVES</span>
                        </>
                    )}
                </h2>

                <p className={styles.reveal}>
                    ILLUSTRATION · GRAPHIC DESIGN · VISUAL EXPERIMENTS
                </p>
            </header>

            <ul className={styles.stamps}>
                {stamps.map((stamp, i) => (
                    <li className={styles.slot} key={i}>
                        <div className={styles.drift}>
                            <div className={styles.float}>
                                <Stamp image={stamp.image} tilt={stamp.tilt} number={i + 1} />
                            </div>
                        </div>
                    </li>
                ))}
            </ul>

            <Link className={styles.button} to={SEE_WORKS_PATH}>
                See Works <span aria-hidden="true">↗</span>
            </Link>
        </section>
    );
}

export default Archive;