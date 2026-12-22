import type { PortfolioContent, ResumeConfig } from "@/lib/validation/schemas";

export interface SummaryPreset {
  id: string;
  label: string;
  targetRole: string;
  summary: string;
}

export const SUMMARY_PRESETS: SummaryPreset[] = [
  {
    id: "fullstack",
    label: "Full-Stack Software Engineer",
    targetRole: "Software Engineer",
    summary:
      "Results-driven Software Engineer with a B.Sc. in Computer Engineering and 1+ years of experience engineering 0-to-1 full-stack applications and AI-driven platforms. Adaptive team collaborator with proven expertise bridging responsive frontends (React, TypeScript) with high-performance backends (FastAPI, Node.js, RAG architectures). Rapidly adapts to modern development tools to build scalable, optimized, and secure digital products alongside cross-functional teams.",
  },
  {
    id: "ai-rag",
    label: "AI / RAG Engineer",
    targetRole: "AI Engineer",
    summary:
      "Applied AI Engineer with a B.Sc. in Computer System Engineering and hands-on experience architecting production multi-tool RAG agents, LLM pipelines, and vector search systems. Proven track record cutting backend response latency by 40% using Mistral embeddings and async Python/FastAPI services. Skilled at taking AI features from research to scalable, user-facing React and TypeScript products.",
  },
  {
    id: "frontend",
    label: "Frontend / React Engineer",
    targetRole: "Frontend Engineer",
    summary:
      "Product-focused Frontend Engineer specializing in React, Next.js, and TypeScript with experience launching 0-to-1 web platforms ahead of schedule. Proven ability to improve UI rendering speed by 20-40% through asset optimization, Cloudflare/Cloudinary delivery, and clean component architecture. Strong collaborator experienced in working directly with founders, designers, and backend teams.",
  },
  {
    id: "backend",
    label: "Backend / API Engineer",
    targetRole: "Backend Engineer",
    summary:
      "Backend Software Engineer experienced in designing asynchronous Python/FastAPI and Node.js/Express REST APIs, PostgreSQL/Supabase schemas, and AI retrieval pipelines. Delivered sub-second API latency for low-bandwidth environments and automated role-based order and inventory workflows. Committed to reliability, testing, and clean cloud deployments on AWS and Vercel.",
  },
];

export function createDefaultResume(content: PortfolioContent): ResumeConfig {
  return {
    fullName: content.site.name || "Ahmad Ilawa",
    location: "Jenin, Palestine",
    phone: content.contact.phone || "+972 592679982",
    email: content.contact.email || "ahmad.o.ilawa@gmail.com",
    links: [
      {
        label: "LinkedIn",
        value: "ahmadilawa",
        url: "https://www.linkedin.com/in/ahmadilawa/",
      },
      {
        label: "GitHub",
        value: "ahmadilawa",
        url: "https://github.com/ahmadilawa",
      },
    ],
    targetRole: "Software Engineer",
    summary: SUMMARY_PRESETS[0].summary,
    education: [
      {
        id: "edu-aaup",
        institution: "ARAB AMERICAN UNIVERSITY PALESTINE",
        location: "Jenin, Palestine",
        degree: "B.Sc. in Computer System Engineering",
        graduation: "Graduated: July 2024",
        visible: true,
      },
    ],
    experience: [
      {
        id: "exp-plantie",
        company: "Plantie",
        subtitle: "AI-Driven Agricultural Platform",
        role: "Co-Founder & Full-Stack Engineer",
        location: "Jenin, Palestine",
        dateRange: "May 2026 - Present",
        bullets: [
          "Architected and optimized a multi-tool RAG (Retrieval-Augmented Generation) agent using Mistral embedding models, reducing backend response times by 40% while integrating live weather and fertilizer calculators.",
          "Engineered full-stack infrastructure to support a dual-engine architecture combining computer vision crop diagnostics with an interactive farmer-to-farmer community networking platform.",
          "Implemented cutting-edge AI research methodologies to refine retrieval accuracy, ensuring context-aware, hyper-localized expert assistance for agricultural end-users.",
        ],
        visible: true,
      },
      {
        id: "exp-candysweet",
        company: "CandySweet",
        subtitle: "E-commerce Platform | Freelance",
        role: "FullStack Developer",
        location: "Jenin, Palestine",
        dateRange: "Dec 2025 - Jan 2026",
        bullets: [
          "Co-developed and launched an end-to-end full-stack e-commerce platform from scratch within a tight two-month deadline, collaborating with a cross-functional team to deploy on Vercel ahead of schedule.",
          "Optimized asset delivery workflows by integrating Cloudinary and Cloudflare storage, accelerating frontend image rendering speeds by 40% to drastically reduce page load times.",
          "Designed a secure, role-based admin dashboard using Supabase, automating backend order fulfillment and global inventory tracking to eliminate manual processing errors.",
        ],
        visible: true,
      },
      {
        id: "exp-luxolis",
        company: "Luxolis",
        subtitle: "Software Development",
        role: "Software Engineer",
        location: "Remote",
        dateRange: "Nov 2024 - Jan 2025",
        bullets: [
          "Architected and launched the luxolis.ai platform from 0-to-1 within a strict one-month timeline, collaborating directly with the CEO, Team Lead, and designer to deliver a production-ready product ahead of schedule.",
          "Engineered full-stack features using React and TypeScript, integrating REST APIs to optimize frontend rendering speeds by 20% for enhanced platform responsiveness.",
          "Managed AWS cloud deployment and implemented advanced SEO strategies via react-helmet, expanding search indexability while establishing testing workflows that cut post-launch bugs by 15%.",
        ],
        visible: true,
      },
    ],
    showCourses: true,
    courses: content.courses
      .filter((c) => c.visible)
      .sort((a, b) => a.order - b.order)
      .map((c) => ({
        id: c.id,
        title: c.title,
        provider: c.provider,
        year: c.year,
        visible: true,
      })),
    leadership: [
      {
        id: "lead-pos",
        title: "Full-Stack Developer, POS System",
        description:
          "Developed a real-time system to automate commercial inventory tracking and secure transactions with 40+ Stars in Github (Remote. 2024).",
        visible: true,
      },
      {
        id: "lead-cohorts",
        title: "Trainee, Technical & AI Cohorts",
        description:
          "Completed 360+ hours of rigorous full-stack and AI training via Gaza Sky Geeks, PSD, and Udemy (West Bank, Palestine. 2023-2026).",
        visible: true,
      },
    ],
    languages:
      "Arabic (Native), English (Professional Working Proficiency / B2 Upper-Intermediate)",
    technicalSkills:
      "JavaScript, TypeScript, Python, C++, C#, React, Redux, Node.js, Express, FastAPI, REST APIs, Retrieval-Augmented Generation (RAG), LLM Integration, Vector Databases, Supabase (PostgreSQL), MongoDB, AWS EC2, Cloudinary, Git/GitHub, Postman, Tailwind CSS, Material UI (MUI).",
    keyCompetencies:
      "Agile collaboration, rapid technical adaptation, problem-solving, cross-functional communication, cross-team alignment",
    density: "compact",
  };
}
