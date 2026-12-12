/** sessionStorage key: which project to scroll back to after the detail page. */
export const RESTORE_KEY = "sw-restore";

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  slug: string;
  number: string;
  name: string;
  description: string;
  role: string;
  stack: string;
  type: string;
  symbol: string;
  /** orbit core glow + dot colour */
  glow: string;
  dot: string;
  /** soft background tint while this project is active */
  tint: string;
  year: string;
  overview: string;
  highlights: string[];
  links: ProjectLink[];
}

export const projects: Project[] = [
  {
    slug: "subdiverse",
    number: "01",
    name: "SUBDIVERSE",
    description: "Community-based web portal and real-time booking platform.",
    role: "FULL STACK DEVELOPER",
    stack: "REACT · FIREBASE · VITE",
    type: "CAPSTONE PROJECT",
    symbol: "SD",
    glow: "rgba(232, 93, 36, 0.9)",
    dot: "var(--color-ember, #e85d24)",
    tint: "rgba(232, 93, 36, 0.14)",
    year: "2026",
    overview: "Subdiverse is a community-based web portal and information system developed for Windward Hills Subdivision. It provides residents and administrators with a centralized platform for managing community services, processing requests, handling reservations, and accessing important announcements.",
    highlights: [
      "Amenity reservation and real-time booking management",
      "Vehicle sticker applications and tracking",
      "Monthly dues management and online payment integration",
      "Resident records and account management",
      "Community announcements and discussion forum",
      "Complaints and concerns management",
      "Subdivision business directory and property listings",
    ],
    links: [
      {
        label: "LIVE APPLICATION",
        href: "https://subdiverse.web.app",
      },
    ],
  },
  {
    slug: "computer-aid",
    number: "02",
    name: "COMPUTER AID (E-COMMERCE)",
    description:
      "An e-commerce platform developed collaboratively for browsing and purchasing computer items and gadgets.",
    role: "FULL STACK DEVELOPER",
    stack: "HTML · CSS · JAVASCRIPT · BOOTSTRAP",
    type: "WEB APP PROJECT",
    symbol: "CA",
    glow: "rgba(220, 55, 210, 0.85)",
    dot: "#F52ABF",
    tint: "rgba(220, 55, 210, 0.13)",
    year: "2025",
    overview:
      "Computer Aid is a group-developed e-commerce web application for purchasing computer products and accessories. It features user login, product purchasing, discount management, and an administrative side for managing product stocks and store operations.",
    highlights: [
      "User login and account access",
      "Product browsing and purchasing functions",
      "Discount management",
      "Admin-side product and inventory management",
      "Stock monitoring",
    ],
    links: [],
  },
  {
    slug: "gearedup",
    number: "03",
    name: "GEAREDUP!",
    description:
      "An organization merchandise project translating the club's identity into wearable and physical materials.",
    role: "CO-PROJECT HEAD · GRAPHIC DESIGNER",
    stack: "DESIGN · MERCHANDISE",
    type: "ORGANIZATION PROJECT",
    symbol: "GD",
    glow: "rgba(80, 255, 100, 0.8)",
    dot: "var(--color-acid, #c8ff32)",
    tint: "rgba(80, 255, 100, 0.10)",
    year: "2025",
    overview:
      "GeareDUP! is a football-themed merchandise initiative under DLSU-D United Patriots, featuring organization-inspired products such as lanyards, shirts, tote bags, stickers, and keychains. As Co-Project Head, I helped lead the initiative and designed selected merchandise, particularly the lanyards and shirts, incorporating the visual identity and spirit of football into the collection.",
    highlights: [
      "Served as Co-Project Head of the merchandise initiative",
      "Designed football-themed lanyards",
      "Designed football-themed shirts",
      "Contributed to the visual identity of the merchandise collection",
      "Helped develop a product lineup including tote bags, stickers, and keychains",
    ],
    links: [
  {
    label: "VIEW PROJECT",
    href: "https://www.facebook.com/share/p/1CVBQ5MYpn/",
  },
],
  },
];

export const getProject = (slug: string) =>
  projects.find((project) => project.slug === slug);
