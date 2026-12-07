export type TeamMember = {
  index: string;
  name: string;
  role: string;
  image: string;
  alt: string;
  responsibilities: [string, string];
};

export const TEAM: TeamMember[] = [
  {
    index: "01",
    name: "Sikandar Abbas",
    role: "Chief Executive Officer",
    image: "/images/team/sikandar-abbas.png",
    alt: "Sikandar Abbas, Chief Executive Officer at NovaroX",
    responsibilities: ["Business Vision & Strategy", "Leadership & Growth"],
  },
  {
    index: "02",
    name: "Muhammad Aashir",
    role: "CFO",
    image: "/images/team/muhammad-aashir.png",
    alt: "Muhammad Aashir, Chief Financial Officer at NovaroX",
    responsibilities: ["Financial Planning", "Budget & Financial Management"],
  },
  {
    index: "03",
    name: "Salman Javed",
    role: "Web & E-commerce Specialist",
    image: "/images/team/salman-javed.png",
    alt: "Salman Javed, Web & E-commerce Specialist at NovaroX",
    responsibilities: ["Website & Shopify Development", "E-commerce Solutions"],
  },
  {
    index: "04",
    name: "Ayeza Arain",
    role: "AI Automation Specialist",
    image: "/images/team/ayeza-arain.png",
    alt: "Ayeza Arain, AI Automation Specialist at NovaroX",
    responsibilities: ["AI Workflow Automation", "Intelligent Process Solutions"],
  },
  {
    index: "05",
    name: "Ayesha Sajjad",
    role: "Frontend Developer",
    image: "/images/team/ayesha-sajjad.png",
    alt: "Ayesha Sajjad, Frontend Developer at NovaroX",
    responsibilities: ["Responsive UI Development", "Interactive Web Interfaces"],
  },
  {
    index: "06",
    name: "Zarnigar Sarwar",
    role: "Web Developer",
    image: "/images/team/zarnigar-sarwar.png",
    alt: "Zarnigar Sarwar, Web Developer at NovaroX",
    responsibilities: ["Website Development", "Web Functionality & Integration"],
  },
];
