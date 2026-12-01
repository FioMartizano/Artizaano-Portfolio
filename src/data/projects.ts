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
    year: "TO BE ADDED",
    overview: "",
    highlights: [],
    links: [],
  },
  {
    slug: "computer-aid",
    number: "02",
    name: "COMPUTER AID (E-COMMERCE)",
    description:
      "An e-commerce platform developed collaboratively for browsing and purchasing computer items and gadgets.",
    role: "FULL STACK DEVELOPER",
    stack: "TO BE ADDED",
    type: "WEB APP PROJECT",
    symbol: "CA",
    glow: "rgba(220, 55, 210, 0.85)",
    dot: "#F52ABF",
    tint: "rgba(220, 55, 210, 0.13)",
    year: "TO BE ADDED",
    overview: "",
    highlights: [],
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
    year: "TO BE ADDED",
    overview: "",
    highlights: [],
    links: [],
  },
];

export const getProject = (slug: string) =>
  projects.find((project) => project.slug === slug);
