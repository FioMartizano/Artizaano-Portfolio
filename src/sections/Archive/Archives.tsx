import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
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

type ArchiveItem = {
    id: string;
    category: "ARTIZAANO" | "DIY";
    title: string;
    description: string;
    image: string;
    alt: string;
};

// Add new pieces here. ARTIZAANO and DIY works intentionally share one gallery.
const archiveItems: ArchiveItem[] = [
    {
        id: "artizaano-01",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Creative Milestone",
        description: "A moment from the ARTIZAANO journey. Add the specific context, recognition, or story behind this piece.",
        image: artizaano1,
        alt: "ARTIZAANO creative milestone",
    },
    {
        id: "artizaano-02",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Selected Work",
        description: "A selected visual from ARTIZAANO. Add a short note about the concept and the work behind it.",
        image: artizaano2,
        alt: "ARTIZAANO selected work",
    },
    {
        id: "artizaano-03",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Artwork",
        description: "An illustration and design from the ARTIZAANO archive.",
        image: artizaano3,
        alt: "ARTIZAANO artwork",
    },
    {
        id: "artizaano-04",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Creative Work",
        description: "A personal creative piece from ARTIZAANO. Add the story or details you'd like visitors to know.",
        image: artizaano4,
        alt: "ARTIZAANO creative work",
    },
    {
        id: "artizaano-05",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Design Experiment",
        description: "A design experiment from ARTIZAANO. Add context or details about the process and outcome.",
        image: artizaano5,
        alt: "ARTIZAANO design experiment",
    },
    {
        id: "artizaano-06",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Illustration",
        description: "An illustration from the ARTIZAANO archive.",
        image: artizaano6,
        alt: "ARTIZAANO illustration",
    },
    {
        id: "artizaano-07",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Conceptual Work",
        description: "A conceptual piece from ARTIZAANO. Add the idea or theme behind this work.",
        image: artizaano7,
        alt: "ARTIZAANO conceptual work",
    },
    {
        id: "artizaano-08",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Digital Art",
        description: "A digital artwork from the ARTIZAANO archive.",
        image: artizaano8,
        alt: "ARTIZAANO digital art",
    },
    {
        id: "artizaano-09",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Photography",
        description: "A photograph from the ARTIZAANO archive.",
        image: artizaano9,
        alt: "ARTIZAANO photography",
    },
    {
        id: "artizaano-10",
        category: "ARTIZAANO",
        title: "ARTIZAANO — Mixed Media",
        description: "A mixed media piece from the ARTIZAANO archive.",
        image: artizaano10,
        alt: "ARTIZAANO mixed media",
    }
];

function Gallery({
    items,
    onSelect,
}: {
    items: ArchiveItem[];
    onSelect: (item: ArchiveItem) => void;
}) {
    return (
        <div className={styles.gallery}>
            {items.map((item, index) => (
                <button
                    type="button"
                    key={item.id}
                    className={styles.tile}
                    onClick={() => onSelect(item)}
                    aria-label={`View ${item.title}`}
                    style={{ "--tile-index": index } as CSSProperties}
                >
                    <img src={item.image} alt={item.alt} loading="lazy" />
                    <span className={styles.tileOpen} aria-hidden="true">↗</span>
                </button>
            ))}
        </div>
    );
}

function Archives() {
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
                <Link to="/" className={styles.back}>← BACK TO HOME</Link>
                <span className={styles.archiveLabel}>PERSONAL ARCHIVE / 001</span>
            </header>

            <section className={styles.collection} aria-labelledby="archive-title">
                <div className={styles.sectionHeading}>
                    <div>
                        <p className={styles.eyebrow}>A MIX OF CREATIVE WORK & EXPERIMENTS</p>
                        <h1 id="archive-title">THINGS I'VE<br />MADE<span>.</span></h1>
                    </div>
                    <p className={styles.sectionDescription}>
                        Artwork, little builds, personal projects, and the things I make just because I can.
                    </p>
                </div>

                <div className={styles.galleryMeta}>
                    <span>THE PERSONAL ARCHIVE</span>
                    <span>{archiveItems.length.toString().padStart(2, "0")} PIECES</span>
                </div>
                <Gallery items={archiveItems} onSelect={setSelected} />
            </section>

            <footer className={styles.footer}>
                <span>MORE TO COME — ALWAYS MAKING.</span>
                <Link to="/">RETURN HOME ↑</Link>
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
