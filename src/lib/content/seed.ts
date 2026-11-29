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
      "AI Engineer shipping production RAG pipelines, multi-tool agents, and full-stack TypeScript & Python web products.",
    availability: "Open to Applied AI & Full-Stack Engineer roles · Remote",
    resumeUrl: "",
    taglines: ["AI Engineer", "Full-Stack Developer"],
    photoUrl: "",
    seo: {
      title: "Ahmad Ilawa — AI Engineer & Full-Stack Developer",
      description:
        "Portfolio of Ahmad Ilawa, AI Engineer & Full-Stack Developer building production RAG pipelines, multi-tool LLM agents, and fast React/TypeScript web products.",
    },
  },
  about: {
    statement:
      "Applied AI Engineer who ships end-to-end systems—from retrieval pipelines and LLM tools to production React & FastAPI apps.",
    paragraphs: [
      "B.Sc. in Computer System Engineering from Arab American University Palestine (graduated July 2024), with 360+ hours of advanced software engineering and AI training (IBM, Gaza Sky Geeks, PSD).",
      "I bridge AI engineering and full-stack product delivery: multi-tool RAG agents, vector search grounding, async FastAPI backends for low-bandwidth environments, and responsive Next.js/React interfaces.",
    ],
    skills: [
      "JavaScript",
      "TypeScript",
      "Python",
      "C++",
      "C#",
      "React",
      "Next.js",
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
      "Firebase",
      "AWS EC2",
      "Vercel",
      "Cloudflare",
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
      problem:
        "Farmers needed grounded, real-time agronomic answers combining weather, fertilizer guidance, and visual crop diagnostics without slow or unverified LLM responses.",
      architecture:
        "Async Python/FastAPI multi-tool agent routing queries between Mistral-embedded vector retrieval, live weather/fertilizer tools, and computer-vision crop diagnostics—engineered for sub-second latency in low-bandwidth rural environments alongside a React platform.",
      metrics: [
        "~40% faster backend responses",
        "Sub-second async API latency",
        "Multi-tool RAG + CV pipeline",
      ],
      tag: "ai",
      stack: ["Python", "FastAPI", "React", "RAG", "Mistral", "Computer Vision"],
      mediaUrl: "",
      link: "https://plantie-website.vercel.app/",
      repoUrl: "",
      visible: true,
      order: 0,
    },
    {
      id: "luxolis",
      title: "Luxolis",
      description:
        "Launched 0-to-1 in one month with React and TypeScript, deployed on AWS with SEO optimization.",
      problem:
        "Needed a production-ready web presence and interface shipped from scratch within a tight 30-day launch window alongside executive and design stakeholders.",
      architecture:
        "Component-driven React and TypeScript frontend tuned for render speed, paired with react-helmet SEO metadata and AWS deployment workflows.",
      metrics: [
        "0-to-1 launch in 1 month",
        "20% faster UI rendering",
        "15% fewer post-launch bugs",
      ],
      tag: "ai",
      stack: ["React", "TypeScript", "AWS", "SEO"],
      mediaUrl: "",
      link: "https://luxolis.ai",
      repoUrl: "",
      visible: true,
      order: 1,
    },
    {
      id: "candysweet",
      title: "CandySweet",
      description:
        "Freelance e-commerce platform deployed on Vercel with a Supabase role-based admin dashboard and Cloudinary/Cloudflare assets.",
      problem:
        "Client needed a fast storefront with media-heavy product catalogs and secure role-based inventory and order administration.",
      architecture:
        "React storefront deployed on Vercel with Supabase row-level auth for admin roles and an optimized Cloudinary/Cloudflare media delivery pipeline.",
      metrics: [
        "40% faster image loading",
        "Shipped end-to-end in 2 months",
        "Role-based Supabase admin",
      ],
      tag: "web",
      stack: ["React", "Supabase", "Vercel", "Cloudinary", "Cloudflare"],
      mediaUrl: "",
      link: "",
      repoUrl: "",
      visible: true,
      order: 2,
    },
    {
      id: "pos-system",
      title: "POS System",
      description:
        "Point-of-sale application with real-time inventory tracking and secure transactions, earning 40+ GitHub stars.",
      problem:
        "Small retail workflows required reliable real-time stock synchronization and transactional checkout without race conditions.",
      architecture:
        "Node.js REST API service handling transactional inventory updates and checkout state, paired with an interactive JavaScript POS interface.",
      metrics: [
        "40+ GitHub stars",
        "Real-time inventory tracking",
        "Transactional REST API",
      ],
      tag: "web",
      stack: ["JavaScript", "Node.js", "REST APIs", "Inventory"],
      mediaUrl: "",
      link: "https://github.com/ahmadilawa",
      repoUrl: "https://github.com/ahmadilawa",
      visible: true,
      order: 3,
    },
  ],
  experience: [
    {
      id: "exp-plantie",
      role: "Co-Founder · AI & Full-Stack Engineer",
      company: "Plantie AI",
      location: "Jenin",
      dateRange: "May 2026 - July 2026",
      bullets: [
        "Architected a multi-tool RAG agent with Mistral embeddings delivering ~40% faster backend responses and improved agricultural query grounding.",
        "Developed asynchronous Python/FastAPI REST endpoints ensuring sub-second latency in low-bandwidth rural environments.",
        "Co-engineered the cross-platform AgriTech product combining React, computer-vision crop diagnostics, and a farmer community.",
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
        "Shipped the complete e-commerce platform in two months on Vercel ahead of schedule.",
        "Delivered 40% faster image loading with Cloudinary and Cloudflare asset optimization.",
        "Built a secure role-based admin dashboard backed by Supabase to automate order fulfillment.",
      ],
      visible: true,
      order: 1,
    },
    {
      id: "exp-luxolis",
      role: "Software Engineer",
      company: "Luxolis",
      location: "Seoul, South Korea · Remote",
      dateRange: "Nov 2024 - Jan 2025",
      bullets: [
        "Launched luxolis.ai 0-to-1 in one month collaborating directly with the CEO, team lead, and designer.",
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
