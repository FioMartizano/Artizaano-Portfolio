import { useRef } from "react";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";
import { useGSAP, gsap } from "../../animations/gsap";
import styles from "./CallingCard.module.css";

import photo from "../../assets/images/about/id.jpg";
import back from "../../assets/images/about/id-back.svg";

function CallingCard() {
    const cardRef = useRef<HTMLButtonElement>(null);
    // rx/ry = rotation in degrees, gx/gy = where the shine sits (%)
    const state = useRef({ rx: 0, ry: 0, gx: 30, gy: 20 });
    const drag = useRef<{ x: number; y: number; ry: number; lastX: number; speed: number } | null>(null);

    const { contextSafe } = useGSAP({ scope: cardRef });

    const paint = () => {
        const card = cardRef.current;
        if (!card) return;
        const { rx, ry, gx, gy } = state.current;
        card.style.setProperty("--rx", `${rx}deg`);
        card.style.setProperty("--ry", `${ry}deg`);
        card.style.setProperty("--gx", `${gx}%`);
        card.style.setProperty("--gy", `${gy}%`);
    };

    const moveTo = contextSafe((values: Partial<typeof state.current>, duration = 0.4, ease = "power3.out") => {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        gsap.to(state.current, { ...values, duration: reduced ? 0 : duration, ease, overwrite: true, onUpdate: paint });
    });

    // The side (front or back) closest to an angle
    const nearestSide = (angle: number) => Math.round(angle / 180) * 180;

    const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        gsap.killTweensOf(state.current);
        drag.current = { x: event.clientX, y: event.clientY, ry: state.current.ry, lastX: event.clientX, speed: 0 };
    };

    const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        const px = (event.clientX - box.left) / box.width;
        const py = (event.clientY - box.top) / box.height;
        const current = drag.current;

        if (current) {
            current.speed = event.clientX - current.lastX;
            current.lastX = event.clientX;
            state.current.ry = current.ry + (event.clientX - current.x) * 0.6;
            state.current.rx = Math.max(-25, Math.min(25, (current.y - event.clientY) * 0.2));
            state.current.gx = px * 100;
            state.current.gy = py * 100;
            paint();
        } else if (event.pointerType === "mouse") {
            // hovering: tilt toward the cursor
            moveTo({
                rx: (0.5 - py) * 14,
                ry: nearestSide(state.current.ry) + (px - 0.5) * 18,
                gx: px * 100,
                gy: py * 100,
            });
        }
    };

    const release = () => {
        const current = drag.current;
        if (!current) return;
        drag.current = null;
        // a quick flick carries the card further around
        moveTo({ rx: 0, ry: nearestSide(state.current.ry + current.speed * 8) }, 0.9, "back.out(1.4)");
    };

    const onPointerLeave = () => {
        if (!drag.current) moveTo({ rx: 0, ry: nearestSide(state.current.ry), gx: 30, gy: 20 }, 0.7);
    };

    const flip = () => moveTo({ rx: 0, ry: nearestSide(state.current.ry) + 180 }, 0.8, "power3.inOut");

    // Keyboard users: Enter, Space or the arrow keys turn the card
    const onClick = (event: MouseEvent) => {
        if (event.detail === 0) flip();
    };
    const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") flip();
    };

    return (
        <div className={styles.wrap}>
            <button
                ref={cardRef}
                type="button"
                className={styles.card}
                aria-label="ID card of Fiona Marie Martizano, designer and developer based in Cavite. Drag or press Enter to turn it over."
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={release}
                onPointerCancel={release}
                onPointerLeave={onPointerLeave}
                onClick={onClick}
                onKeyDown={onKeyDown}
            >
                <span className={`${styles.face} ${styles.front}`}>
                    <span className={styles.id}>
                        <span className={styles.brand}>ARTIZAANO</span>
                        <span className={styles.type}>WEBSITE ACCESS CARD</span>

                        <span className={styles.fields}>
                            <span><small>1. Surname</small>MARTIZANO</span>
                            <span><small>2. Given names</small>FIONA MARIE G.</span>
                            <span><small>3. Role</small>DESIGNER + DEVELOPER</span>
                            <span><small>4. Based in</small>CAVITE, PH</span>
                            <span><small>5. Contact</small>artizaano@gmail.com</span>
                        </span>

                        <img className={styles.photo} src={photo} alt="Portrait of Fiona" draggable={false} />

                        <span className={styles.stamp} aria-hidden="true">✦ NO BORING PIXELS ✦</span>
                        <span className={styles.signature} aria-hidden="true">Fiona</span>

                        <span className={styles.strip} aria-hidden="true">
                            ARTIZAANO&lt;&lt;FIONA&lt;MARIE&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;<br />
                            DESIGN&lt;MOTION&lt;DEVELOPMENT&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
                        </span>
                    </span>
                </span>
                <span className={`${styles.face} ${styles.back}`}>
                    <img src={back} alt="Back: ARTIZAANO, branding, web and visual identity" draggable={false} />
                </span>
            </button>
            <p className={styles.hint}>↔ DRAG TO TURN</p>
        </div>
    );
}

export default CallingCard;