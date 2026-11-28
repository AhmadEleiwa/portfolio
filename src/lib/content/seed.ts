import { DEFAULT_THEMES, WARM_PAPER_THEME } from "@/lib/theme/defaults";
import {
  STORE_VERSION,
  type PortfolioContent,
  type StoreData,
} from "@/lib/validation/schemas";

export const DEFAULT_CONTENT: PortfolioContent = {
  site: {
    name: "Ahmad Ilawa",
    headline:
      "Full Stack Developer | Building Production-Ready AI & RAG Solutions | React, Node, Python, LLMs",
    taglines: ["AI Engineer", "Full-Stack Developer"],
    photoUrl: "",
    seo: {
      title: "Ahmad Ilawa — AI Engineer & Full-Stack Developer",
      description:
        "Personal portfolio of Ahmad Ilawa, Computer Systems Engineer in Jenin, Palestine building production-ready AI & RAG systems and full-stack web applications.",
    },
  },
  about: {
    statement:
      "Computer Systems Engineer building production-ready web apps and applied AI systems.",
    paragraphs: [
      "B.Sc. in Computer System Engineering from Arab American University Palestine (graduated July 2024), based in Jenin, Palestine.",
      "I focus on production-ready RAG pipelines, LLM integrations, and full-stack TypeScript and Python systems.",
    ],
    skills: [
      "JavaScript",
      "TypeScript",
      "Python",
      "C++",
      "C#",
      "React",
      "Redux",
      "Node.js",
      "Express",
      "FastAPI",
      "REST APIs",
      "RAG",
      "LLM integration",
      "Vector databases",
      "Supabase (PostgreSQL)",
      "MongoDB",
      "AWS EC2",
      "Cloudinary",
      "Git/GitHub",
      "Postman",
      "Tailwind CSS",
      "MUI",
    ],
  },
  projects: [
    {
      id: "plantie",
      title: "Plantie",
      description:
        "AI agricultural platform with a multi-tool RAG agent using Mistral embeddings (~40% faster backend responses), live weather and fertilizer tools, computer-vision crop diagnostics, and a farmer community.",
      tag: "ai",
      stack: ["Python", "FastAPI", "RAG", "Mistral", "Computer Vision"],
      mediaUrl: "",
      link: "",
      visible: true,
      order: 0,
    },
    {
      id: "luxolis",
      title: "Luxolis",
      description:
        "Launched 0-to-1 in one month with React and TypeScript, deployed on AWS with SEO optimization.",
      tag: "ai",
      stack: ["React", "TypeScript", "AWS", "SEO"],
      mediaUrl: "",
      link: "https://luxolis.ai",
      visible: true,
      order: 1,
    },
    {
      id: "candysweet",
      title: "CandySweet",
      description:
        "Freelance e-commerce platform deployed on Vercel with a Supabase role-based admin dashboard and Cloudinary/Cloudflare assets.",
      tag: "web",
      stack: ["React", "Supabase", "Vercel", "Cloudinary", "Cloudflare"],
      mediaUrl: "",
      link: "",
      visible: true,
      order: 2,
    },
    {
      id: "pos-system",
      title: "POS System",
      description:
        "Point-of-sale application with real-time inventory tracking and secure transactions, earning 40+ GitHub stars.",
      tag: "web",
      stack: ["JavaScript", "Node.js", "REST APIs", "Inventory"],
      mediaUrl: "",
      link: "https://github.com/ahmadilawa",
      visible: true,
      order: 3,
    },
  ],
  experience: [
    {
      id: "exp-plantie",
      role: "Co-Founder & Full-Stack Engineer",
      company: "Plantie",
      location: "Jenin",
      dateRange: "May 2026 - Present",
      bullets: [
        "Built a multi-tool RAG agent with Mistral embeddings delivering ~40% faster backend responses.",
        "Architected a dual-engine platform combining computer-vision crop diagnostics and a farmer-to-farmer community.",
        "Conducted retrieval-accuracy research to improve agricultural query grounding and tool selection.",
      ],
      visible: true,
      order: 0,
    },
    {
      id: "exp-candysweet",
      role: "Full-Stack Developer",
      company: "CandySweet (Freelance)",
      location: "Remote",
      dateRange: "Dec 2025 - Jan 2026",
      bullets: [
        "Shipped the complete e-commerce platform in two months on Vercel.",
        "Delivered 40% faster image loading with Cloudinary and Cloudflare asset optimization.",
        "Built a secure role-based admin dashboard backed by Supabase.",
      ],
      visible: true,
      order: 1,
    },
    {
      id: "exp-luxolis",
      role: "Software Engineer",
      company: "Luxolis",
      location: "Remote",
      dateRange: "Nov 2024 - Jan 2025",
      bullets: [
        "Launched the product 0-to-1 in one month collaborating directly with the CEO, team lead, and designer.",
        "Built React and TypeScript interfaces achieving 20% faster rendering.",
        "Managed AWS deployment and SEO via react-helmet, resulting in 15% fewer post-launch bugs.",
      ],
      visible: true,
      order: 2,
    },
  ],
  courses: [
    {
      id: "course-ibm-llm",
      title: "Generative AI and LLMs: Architecture and Data Preparation",
      provider: "IBM",
      year: "November 10, 2026",
      link: "https://coursera.org/share/e588204d6586b2841b392ca062207049",
      certificateUrl: "/certs/LLM%20data%20prepration.pdf",
      visible: true,
      order: 0,
    },
    {
      id: "course-ibm-agility",
      title: "Delivering Quality Work with Agility",
      provider: "IBM",
      year: "November 2, 2026",
      link: "https://coursera.org/share/0e9d6160add5ea68160e8e3280074676",
      certificateUrl: "/certs/LLM%20Quality%20%20Delveiry.pdf",
      visible: true,
      order: 1,
    },
    {
      id: "course-fullstack-ai",
      title: "Frontend Development with React",
      provider: "Gaza Sky Geeks",
      year: "2023",
      link: "",
      certificateUrl: "/certs/Frontent%20Development%20with%20React.pdf",
      visible: true,
      order: 2,
    },
    {
      id: "course-psd-ai",
      title: "AI Training",
      provider: "PSD",
      year: "2025",
      link: "",
      certificateUrl: "/certs/Advance%20AI%20by%20PSD.pdf",
      visible: true,
      order: 3,
    },
  ],
  contact: {
    email: "ahmad.o.ilawa@gmail.com",
    links: [
      { label: "GitHub", url: "https://github.com/ahmadilawa" },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/ahmadilawa/" },
    ],
    showPhone: false,
    phone: "",
  },
  sectionSettings: {
    autoplaySeconds: 5,
    sections: [
      { id: "hero", label: "Hero", visible: true, order: 0 },
      { id: "about", label: "About", visible: true, order: 1 },
      { id: "projects", label: "Projects", visible: true, order: 2 },
      { id: "experience", label: "Experience", visible: true, order: 3 },
      { id: "courses", label: "Courses", visible: true, order: 4 },
      { id: "contact", label: "Find me", visible: true, order: 5 },
    ],
  },
};

export function createSeedStore(): StoreData {
  return {
    version: STORE_VERSION,
    updatedAt: "2026-11-28T00:00:00.000Z",
    content: structuredClone(DEFAULT_CONTENT),
    draftContent: null,
    themes: structuredClone(DEFAULT_THEMES),
    activeThemeId: WARM_PAPER_THEME.id,
  };
}
