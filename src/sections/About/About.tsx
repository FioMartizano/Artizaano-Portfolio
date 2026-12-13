import { useRef } from "react";
import { useGSAP, gsap } from "../../animations/gsap";
import styles from "./About.module.css";
import CallingCard from "./CallingCard";

// Splits a word into letters so each one can animate on its own.
function Word({ text, className = "" }: { text: string; className?: string }) {
    return (
        <span className={`${styles.word} ${className}`}>
            {Array.from(text).map((letter, i) => (
                <span key={i} className={styles.char}>
                    <span className={styles.bob} style={{ animationDelay: `${i * 0.12}s` }}>
                        <span className={styles.glyph}>{letter}</span>
                    </span>
                </span>
            ))}
        </span>
    );
}

function About() {
    const sectionRef = useRef<HTMLElement>(null);

    useGSAP(() => {
        const section = sectionRef.current;
        if (!section) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const q = gsap.utils.selector(section);
        const content = q(`.${styles.content}`);
        const lines = q(`.${styles.statementLine}`);
        const chars = q(`.${styles.char}`);
        const softText = q(`.${styles.eyebrow}, .${styles.intro}, .${styles.body}, .${styles.bottomNote}`);

        // 1. Letters flip up one by one
        gsap.set(softText, { autoAlpha: 0, y: 30, filter: "blur(9px)" });
        gsap.set(chars, { autoAlpha: 0, yPercent: 110, rotationX: -95, transformOrigin: "50% 100%" });

        gsap.timeline({
            scrollTrigger: { trigger: section, start: "top 65%", toggleActions: "play none none reverse" },
        })
            .to(softText.slice(0, 2), { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.6, stagger: 0.12, ease: "power3.out" })
            .to(chars, { autoAlpha: 1, yPercent: 0, rotationX: 0, duration: 0.8, stagger: 0.035, ease: "back.out(1.8)" }, "-=0.3")
            .to(softText.slice(2), { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.6, stagger: 0.12, ease: "power3.out" }, "-=0.35");

        // The card swings up into view
        gsap.from(q(`.${styles.cardSide}`), {
            autoAlpha: 0, y: 90, rotationX: 40, scale: 0.85, transformPerspective: 1200, duration: 1, ease: "back.out(1.4)",
            scrollTrigger: { trigger: q(`.${styles.showcase}`)[0], start: "top 82%", toggleActions: "play none none reverse" },
        });

        // 2. Lines slide in from the left as you scroll
        lines.forEach((line, i) => {
            gsap.fromTo(
                line,
                { x: () => window.innerWidth * -0.05 * (i + 1) },
                { x: 0, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "top 10%", scrub: 0.6, invalidateOnRefresh: true } }
            );
        });

        // 3. The text drifts up and fades as "What I do" arrives
        gsap.fromTo(
            content,
            { y: 0, opacity: 1 },
            { y: -90, opacity: 0.1, ease: "none", immediateRender: false, scrollTrigger: { trigger: section, start: "bottom 55%", end: "bottom 10%", scrub: true } }
        );

        // 4. Letters jump away from the cursor and light up
        if (!window.matchMedia("(pointer: fine)").matches) return;

        const letters = chars.map((char) => {
            const glyph = char.querySelector(`.${styles.glyph}`) as HTMLElement;
            return {
                char,
                glyph,
                moveY: gsap.quickTo(glyph, "y", { duration: 0.35, ease: "power3.out" }),
                stretch: gsap.quickTo(glyph, "scaleY", { duration: 0.35, ease: "power3.out" }),
            };
        });

        const react = (x: number, y: number) => {
            letters.forEach(({ char, glyph, moveY, stretch }) => {
                const box = char.getBoundingClientRect();
                const distance = Math.hypot(x - (box.left + box.width / 2), y - (box.top + box.height / 2));
                const force = Math.max(0, 1 - distance / 170);
                moveY(-26 * force);
                stretch(1 + 0.18 * force);
                glyph.toggleAttribute("data-near", force > 0.4);
            });
        };

        const onMove = (event: PointerEvent) => react(event.clientX, event.clientY);
        const onLeave = () => react(-9999, -9999);

        section.addEventListener("pointermove", onMove);
        section.addEventListener("pointerleave", onLeave);
        return () => {
            section.removeEventListener("pointermove", onMove);
            section.removeEventListener("pointerleave", onLeave);
        };
    }, { scope: sectionRef });

    return (
        <section id="about" ref={sectionRef} className={styles.about} aria-labelledby="about-title">
            <div className={styles.content}>
                <div className={styles.textSide}>
                <p className={styles.eyebrow}><span className={styles.eyebrowLine} />A LITTLE ABOUT ME<span className={styles.eyebrowLine} /></p>
                <p className={styles.intro}>HEY, I'M FIONA.</p>
                <h2 id="about-title" className={styles.title} aria-label="I make the web look and move good.">
                    <span className={styles.statementLine} aria-hidden="true">
                        <Word text="I" /> <Word text="MAKE" /> <Word text="THE" /> <Word text="WEB" />
                    </span>
                    <span className={`${styles.statementLine} ${styles.secondLine}`} aria-hidden="true">
                        <Word text="LOOK" /> <Word text="AND" className={styles.outline} /> <Word text="MOVE" className={styles.wave} />
                    </span>
                    <span className={`${styles.statementLine} ${styles.lastLine}`} aria-hidden="true">
                        <Word text="GOOD." className={styles.accent} />
                    </span>
                </h2>
                <p className={styles.body}>
                    I'm a Cavite-based designer and developer who can't leave a pixel alone. I love the whole loop: sketching an idea, shaping it into a clean interface, giving it a little motion, and then actually building it.
                </p>
                <p className={styles.bottomNote}>DESIGN <span>·</span> MOTION <span>·</span> DEVELOPMENT</p>
                </div>

                <div className={styles.showcase}>
                    <div className={styles.cardSide}>
                        <CallingCard />
                    </div>
                </div>
            </div>
        </section>
    );
}

export default About;