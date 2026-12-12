import { useRef } from "react";
import { useGSAP, gsap } from "../../animations/gsap";
import styles from "./About.module.css";

function About() {
    const sectionRef = useRef<HTMLElement>(null);

    useGSAP(() => {
        const section = sectionRef.current;
        if (!section) return;

        const eyebrow = section.querySelector(`.${styles.eyebrow}`);
        const intro = section.querySelector(`.${styles.intro}`);
        const lines = section.querySelectorAll(`.${styles.statementLine}`);
        const description = section.querySelector(`.${styles.body}`);
        const note = section.querySelector(`.${styles.bottomNote}`);
        if (!eyebrow || !intro || !description || !note || !lines.length) return;

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const targets = [eyebrow, intro, ...Array.from(lines), description, note];
        if (reduced) {
            gsap.set(targets, { autoAlpha: 1, y: 0, filter: "blur(0px)" });
            return;
        }

        gsap.set(targets, { autoAlpha: 0, y: 34, filter: "blur(9px)" });
        gsap.timeline({
            scrollTrigger: {
                trigger: section,
                start: "top 68%",
                toggleActions: "play none none reverse",
            },
        })
            .to(eyebrow, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.55, ease: "power3.out" })
            .to(intro, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.65, ease: "power3.out" }, "-=0.18")
            .to(lines, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.85, stagger: 0.22, ease: "power4.out" }, "-=0.12")
            .to(description, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.75, ease: "power3.out" }, "-=0.15")
            .to(note, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.5, ease: "power3.out" }, "-=0.1");
    }, { scope: sectionRef });

    return (
        <section id="about" ref={sectionRef} className={styles.about} aria-labelledby="about-title">
            <div className={styles.content}>
                <p className={styles.eyebrow}><span className={styles.eyebrowLine} />A LITTLE ABOUT ME<span className={styles.eyebrowLine} /></p>
                <p className={styles.intro}>HEY, I'M FIONA.</p>
                <h2 id="about-title" className={styles.title}>
                    <span className={styles.statementLine}>I MAKE THE WEB</span>
                    <span className={`${styles.statementLine} ${styles.secondLine}`}>LOOK <span className={styles.outline}>AND</span> MOVE</span>
                    <span className={`${styles.statementLine} ${styles.lastLine}`}><span className={styles.accent}>GOOD.</span></span>
                </h2>
                <p className={styles.body}>
                    I'm a Cavite-based designer and developer who can't leave a pixel alone. I love the whole loop: sketching an idea, shaping it into a clean interface, giving it a little motion, and then actually building it.
                </p>
                <p className={styles.bottomNote}>DESIGN <span>·</span> MOTION <span>·</span> DEVELOPMENT</p>
            </div>
        </section>
    );
}

export default About;
