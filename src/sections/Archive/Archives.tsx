import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent, SyntheticEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import styles from "./Archives.module.css";

import artizaano1 from "../../assets/images/projects/artizaano_1.jpg";
import artizaano2 from "../../assets/images/projects/artizaano_2.jpg";
import artizaano3 from "../../assets/images/projects/artizaano_3.jpg";
import artizaano4 from "../../assets/images/projects/artizaano_4.jpg";
import artizaano5 from "../../assets/images/projects/artizaano_5.jpg";
import artizaano6 from "../../assets/images/projects/artizaano_6.jpg";
import artizaano7 from "../../assets/images/projects/artizaano_7.jpg";
import artizaano8 from "../../assets/images/projects/artizaano_8.png";
import artizaano9 from "../../assets/images/projects/artizaano_9.png";
import artizaano10 from "../../assets/images/projects/artizaano_10.png";
import artizaano11 from "../../assets/images/projects/artizaano_11.jpg";
import artizaano12 from "../../assets/images/projects/artizaano_12.png";
import artizaano13 from "../../assets/images/projects/artizaano_13.png";
import artizaano14 from "../../assets/images/projects/artizaano_14.jpg";
import artizaano15 from "../../assets/images/projects/artizaano_15.png";
import artizaano16 from "../../assets/images/projects/artizaano_16.png";
import artizaano17 from "../../assets/images/projects/artizaano_17.png";
import artizaano18 from "../../assets/images/projects/artizaano_18.jpg";
import artizaano19 from "../../assets/images/projects/artizaano_19.jpg";
import artizaano20 from "../../assets/images/projects/artizaano_20.jpg";
import solace from "../../assets/images/projects/solace.png";
import tinatangi from "../../assets/images/projects/tinatangi.png";
import minimithi from "../../assets/images/projects/minimithi.jpg";
import madeline from "../../assets/images/projects/madeline.jpg";
import buhos from "../../assets/images/projects/Buhos.jpg";
import artizaano21 from "../../assets/images/projects/artizaano_21.jpg";

type ArchiveItem = {
    id: string;
    category: "ARTIZAANO" | "DIY";
    title: string;
    description: string;
    image: string;
    alt: string;
};

const archiveItems: ArchiveItem[] = [
    {
        id: "artizaano-01",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Creative Milestone",
        description: "got noticed by papa jericho?!",
        image: artizaano1,
        alt: "ARTIZAANO creative milestone",
    },
    {
        id: "artizaano-02",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Creative Milestone",
        description: "liked by Rudy Mancuso <3",
        image: artizaano2,
        alt: "ARTIZAANO creative milestone",
    },
    {
        id: "artizaano-03",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Creative Milestone",
        description: "artwork reshared by THE JADEN SMITH.",
        image: artizaano3,
        alt: "ARTIZAANO creative milestone",
    },
    {
        id: "artizaano-04",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Creative Work",
        description: "A personal creative piece from ARTIZAANO. ",
        image: artizaano4,
        alt: "ARTIZAANO creative work",
    },
    {
        id: "artizaano-05",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Collaboration",
        description: "A collaborative piece from The laughing boy project by Sir Hersley Casero.",
        image: artizaano5,
        alt: "ARTIZAANO collaboration",
    },
    {
        id: "artizaano-06",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Illustration",
        description: "An illustration from the ARTIZAANO archive. (Jericho Rosales)",
        image: artizaano6,
        alt: "ARTIZAANO illustration",
    },
    {
        id: "artizaano-07",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Illustration",
        description: "An illustration from the ARTIZAANO archive. (Rudy Mancuso)",
        image: artizaano7,
        alt: "ARTIZAANO illustration",
    },
    {
        id: "artizaano-08",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Merch Design",
        description: "A merchandise design for the DUPFC's GeareDUP! Project.",
        image: artizaano8,
        alt: "ARTIZAANO merchandise design",
    },
    {
        id: "artizaano-09",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Illustration",
        description: "An illustration from the ARTIZAANO archive.",
        image: artizaano9,
        alt: "ARTIZAANO illustration",
    },
    {
        id: "artizaano-10",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Graphic Design",
        description: "A customized calendar design from the ARTIZAANO archive.",
        image: artizaano10,
        alt: "ARTIZAANO graphic design",
    },
    {
        id: "artizaano-11",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Mod",
        description: "A modified watch piece from the ARTIZAANO archive. (Batman Theme)",
        image: artizaano11,
        alt: "ARTIZAANO modified watch",
    },
    {
        id: "artizaano-12",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Illustration",
        description: "An illustration from the ARTIZAANO archive.",
        image: artizaano12,
        alt: "ARTIZAANO illustration",
    },
    {
        id: "artizaano-13",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Graphic Design",
        description: "A graphic design from the ARTIZAANO archive.",
        image: artizaano13,
        alt: "ARTIZAANO graphic design",
    },
    {
        id: "artizaano-14",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Merch Design",
        description: "A merchandise design from the ARTIZAANO archive in collaboration with Army Cavite Fanbase.",
        image: artizaano14,
        alt: "ARTIZAANO merchandise design",
    },
    {
        id: "artizaano-15",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Merch Design",
        description: "A merchandise design from the ARTIZAANO archive in collaboration with DUPFC's GeareDUP! Project.",
        image: artizaano15,
        alt: "ARTIZAANO merchandise design",
    },
    {
        id: "artizaano-16",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Merch Design",
        description: "A merchandise design from the ARTIZAANO archive in collaboration with DUPFC's GeareDUP! Project.",
        image: artizaano16,
        alt: "ARTIZAANO merchandise design",
    },
    {
        id: "artizaano-17",
        category: "ARTIZAANO",
        title: "ARTIZAANO — The Albion Index",
        description: "A personal web development project made using Framer.",
        image: artizaano17,
        alt: "ARTIZAANO web development project",
    },
    {
        id: "artizaano-18",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Photography",
        description: "A photograph from the ARTIZAANO archive during Paru-Paro Festival.",
        image: artizaano18,
        alt: "ARTIZAANO photography",
    },
    {
        id: "artizaano-19",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Photography",
        description: "A photograph from the ARTIZAANO archive.",
        image: artizaano19,
        alt: "ARTIZAANO Photography",
    },
    {
        id: "artizaano-20",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Photography",
        description: "A photograph from the ARTIZAANO archive.",
        image: artizaano20,
        alt: "ARTIZAANO Photography",
    },
    {
        
        id: "artizaano-21",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Merch Design",
        description: "A merch design for MURO Clothing",
        image: artizaano21,
        alt: "ARTIZAANO Merch Design",
    },
    {
        id: "artizaano-22",
        category: "ARTIZAANO",
        title: "ARTIZAANO — SOLACE",
        description: "An album cover design for Tyler Arcilla's single Solace.",
        image: solace,
        alt: "ARTIZAANO Album Cover Design",
    },
    {
        id: "artizaano-23",
        category: "ARTIZAANO",
        title: "ARTIZAANO — TINATANGI",
        description: "An album cover design for Tyler Arcilla's single Tinatangi.",
        image: tinatangi,
        alt: "ARTIZAANO Album Cover Design",
    },
    {
        id: "artizaano-24",
        category: "ARTIZAANO",
        title: "ARTIZAANO — MADLINE",
        description: "An album cover design for Tyler Arcilla's Album Madeline.",
        image: madeline,
        alt: "ARTIZAANO Album Cover Design",
    },
    {
        id: "artizaano-25",
        category: "ARTIZAANO",
        title: "ARTIZAANO — BUHOS",
        description: "An album cover design for Tyler Arcilla's single Buhos.",
        image: buhos,
        alt: "ARTIZAANO Album Cover Design",
    },
    {
        id: "artizaano-26",
        category: "ARTIZAANO",
        title: "ARTIZAANO — MINIMITHI",
        description: "An album cover design for Tyler Arcilla's single Minimithi.",
        image: minimithi,
        alt: "ARTIZAANO Album Cover Design",
    },


    




];

// Where each piece floats: x/y = position in the stage (%), size = scale, depth = how far it follows the cursor (px).
// Add one line here when you add a new piece.
const layout = [
    { x: 10, y: 19, size: 1.05, depth: 34 },
    { x: 30, y: 14, size: 0.8, depth: 18 },
    { x: 52, y: 15, size: 0.9, depth: 46 },
    { x: 73, y: 13, size: 0.82, depth: 22 },
    { x: 90, y: 25, size: 1.05, depth: 40 },
    { x: 9, y: 54, size: 0.85, depth: 20 },
    { x: 91, y: 58, size: 0.9, depth: 26 },
    { x: 20, y: 83, size: 1, depth: 44 },
    { x: 47, y: 86, size: 0.82, depth: 24 },
    { x: 75, y: 83, size: 1.05, depth: 36 },
];

// Gives every image a similar visual area without cropping it.
function fitImage(event: SyntheticEvent<HTMLImageElement>) {
    const img = event.currentTarget;
    const ratio = Math.sqrt(img.naturalWidth / img.naturalHeight);
    img.closest("button")?.style.setProperty("--ratio", ratio.toFixed(3));
}

function tiltCard(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== "mouse") return;
    const tile = event.currentTarget;
    const box = tile.getBoundingClientRect();
    const px = (event.clientX - box.left) / box.width - 0.5;
    const py = (event.clientY - box.top) / box.height - 0.5;
    tile.style.setProperty("--rx", `${(-py * 16).toFixed(2)}deg`);
    tile.style.setProperty("--ry", `${(px * 16).toFixed(2)}deg`);
}

function resetTilt(event: PointerEvent<HTMLButtonElement>) {
    event.currentTarget.style.setProperty("--rx", "0deg");
    event.currentTarget.style.setProperty("--ry", "0deg");
}

function FloatingGallery({
    items,
    onSelect,
}: {
    items: ArchiveItem[];
    onSelect: (item: ArchiveItem) => void;
}) {
    const stageRef = useRef<HTMLDivElement>(null);

    // The pieces drift toward the cursor with a soft, delayed follow.
    useEffect(() => {
        const stage = stageRef.current;
        if (!stage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const target = { x: 0, y: 0 };
        const current = { x: 0, y: 0 };
        let frame = 0;

        const tick = () => {
            current.x += (target.x - current.x) * 0.07;
            current.y += (target.y - current.y) * 0.07;
            stage.style.setProperty("--mx", current.x.toFixed(4));
            stage.style.setProperty("--my", current.y.toFixed(4));
            const moving = Math.abs(target.x - current.x) + Math.abs(target.y - current.y) > 0.001;
            frame = moving ? requestAnimationFrame(tick) : 0;
        };

        const onMove = (event: globalThis.PointerEvent) => {
            if (event.pointerType !== "mouse") return;
            const box = stage.getBoundingClientRect();
            target.x = (event.clientX / window.innerWidth) * 2 - 1;
            target.y = (event.clientY / window.innerHeight) * 2 - 1;
            stage.style.setProperty("--cx", `${event.clientX - box.left}px`);
            stage.style.setProperty("--cy", `${event.clientY - box.top}px`);
            if (!frame) frame = requestAnimationFrame(tick);
        };

        window.addEventListener("pointermove", onMove);
        return () => {
            window.removeEventListener("pointermove", onMove);
            cancelAnimationFrame(frame);
        };
    }, []);

    return (
        <div ref={stageRef} className={styles.stage}>
            <div className={styles.glow} aria-hidden="true" />

            <div className={styles.heading}>
                <p className={styles.eyebrow}>A MIX OF CREATIVE WORK & EXPERIMENTS</p>
                <h1 id="archive-title">THINGS I'VE<br />MADE<span>.</span></h1>
                <p className={styles.sectionDescription}>
                    Artwork, little builds, personal projects, and the things I make just because I can.
                </p>
            </div>

            <div className={styles.tiles}>
                {items.map((item, index) => {
                    const spot = layout[index % layout.length];
                    return (
                        <button
                            type="button"
                            key={item.id}
                            className={styles.tile}
                            onClick={() => onSelect(item)}
                            onPointerMove={tiltCard}
                            onPointerLeave={resetTilt}
                            aria-label={`View ${item.title}`}
                            style={{
                                "--index": index,
                                "--x": `${spot.x}%`,
                                "--y": `${spot.y}%`,
                                "--size": spot.size,
                                "--depth": `${spot.depth}px`,
                            } as CSSProperties}
                        >
                            <span className={styles.enter}>
                                <span className={styles.float}>
                                    <span className={styles.card}>
                                        <img src={item.image} alt={item.alt} onLoad={fitImage} />
                                        <span className={styles.caption} aria-hidden="true">
                                            {item.title.replace("ARTIZAANO — ", "")} ↗
                                        </span>
                                    </span>
                                </span>
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

function Archives() {
    const location = useLocation();
    const returnTo = location.state?.returnTo as
        | { pathname: string; scrollY: number }
        | undefined;
    const homePath = returnTo?.pathname ?? "/";
    const homeState = returnTo
        ? { restoreScrollY: returnTo.scrollY }
        : undefined;

    const [selected, setSelected] = useState<ArchiveItem | null>(null);

    useEffect(() => {
        if (!selected) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setSelected(null);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [selected]);

    return (
        <main className={styles.archive}>
            <header className={styles.topbar}>
                <Link to={homePath} state={homeState} className={styles.back}>← BACK TO HOME</Link>
                <span className={styles.archiveLabel}>PERSONAL ARCHIVE / 001</span>
            </header>

            <section className={styles.collection} aria-labelledby="archive-title">
                <FloatingGallery items={archiveItems} onSelect={setSelected} />

                <div className={styles.galleryMeta}>
                    <span>HOVER TO PEEK — CLICK TO OPEN</span>
                    <span>{archiveItems.length.toString().padStart(2, "0")} PIECES</span>
                </div>
            </section>

            <footer className={styles.footer}>
                <span>MORE TO COME — ALWAYS MAKING.</span>
                <Link to={homePath} state={homeState}>RETURN HOME ↑</Link>
            </footer>

            {selected && (
                <div
                    className={styles.infoBackdrop}
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) setSelected(null);
                    }}
                >
                    <aside
                        className={styles.infoPanel}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="archive-item-title"
                    >
                        <button
                            type="button"
                            className={styles.close}
                            onClick={() => setSelected(null)}
                            aria-label="Close details"
                        >×</button>
                        <img className={styles.panelImage} src={selected.image} alt={selected.alt} />
                        <p className={styles.panelEyebrow}>{selected.category} / FROM THE ARCHIVE</p>
                        <h2 id="archive-item-title">{selected.title}</h2>
                        <p className={styles.panelDescription}>{selected.description}</p>
                        <span className={styles.panelIndex}>{selected.id.toUpperCase()}</span>
                    </aside>
                </div>
            )}
        </main>
    );
}

export default Archives;