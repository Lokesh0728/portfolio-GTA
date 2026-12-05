export interface ResumeExperience {
  role: string;
  company: string;
  period: string;
  highlights: string[];
}

export interface ResumeProject {
  title: string;
  subtitle: string;
  tech: string[];
  url?: string;
  highlights: string[];
}

export interface SkillGroup {
  category: string;
  items: { name: string; iconKey?: string }[];
}

export const RESUME = {
  name: "Lokesh R",
  shortName: "LOKESH R",
  role: "Full-Stack Developer",
  secondaryRole: "MERN Stack Developer",
  tagline: "1+ Year Building Scalable Web Apps, CRMs & Interactive Experiences",
  contact: {
    phone: "+91 6382843058",
    email: "lokeshrajesh002@gmail.com",
    linkedin: "https://www.linkedin.com/in/lokesh015dev",
    github: "https://github.com/Lokesh0728",
    portfolio: "https://proffessional-portfolio-beta.vercel.app/",
    resumeUrl: "/resume/Lokesh_R_Full_Stack_Developer_Resume.pdf",
  },
  summary:
    "Full-Stack and MERN Stack Developer with 1 year of hands-on experience building scalable, responsive, and user-focused web applications using React.js, Next.js, Node.js, Express.js, MongoDB, and REST APIs. Skilled in developing dynamic interfaces, integrating backend services for CRUD operations and authentication workflows, converting Figma designs to code, and collaborating through Git and GitHub workflows.",
  shotACallouts: [
    {
      kicker: "01 // CORE STACK",
      title: "MERN & NEXT.JS",
      detail: "Scalable full-stack apps with React.js, Next.js, Node.js & MongoDB",
      iconKey: "nextdotjs",
    },
    {
      kicker: "02 // BACKEND & API",
      title: "REST API & AUTH",
      detail: "CRUD workflows, Express.js endpoints & secure authentication",
      iconKey: "nodedotjs",
    },
    {
      kicker: "03 // UI ENGINEERING",
      title: "FIGMA TO CODE",
      detail: "Responsive Tailwind CSS interfaces & reusable components",
      iconKey: "figma",
    },
  ],
  shotBCallouts: [
    {
      kicker: "04 // CURRENT ROLE",
      title: "XORTICANTECHLOGIC",
      detail: "Full-Stack Developer leading CRM & client-facing web delivery",
      iconKey: "react",
    },
    {
      kicker: "05 // DEPLOYED WORK",
      title: "3 LIVE SYSTEMS",
      detail: "Trending Jewellers E-commerce, 3D Portfolio & Institute CRM",
      iconKey: "vercel",
    },
    {
      kicker: "06 // CREDENTIAL",
      title: "B.SC CS · MERN CERT",
      detail: "Sri Ramakrishna Mission Vidyalaya & KGiSL Micro College",
      iconKey: "mongodb",
    },
  ],
  skills: [
    {
      category: "Frontend",
      items: [
        { name: "React.js", iconKey: "react" },
        { name: "Next.js", iconKey: "nextdotjs" },
        { name: "TypeScript", iconKey: "typescript" },
        { name: "JavaScript (ES6+)", iconKey: "javascript" },
        { name: "Tailwind CSS", iconKey: "tailwindcss" },
        { name: "HTML5", iconKey: "html5" },
        { name: "CSS3", iconKey: "css" },
      ],
    },
    {
      category: "Backend & Data",
      items: [
        { name: "Node.js", iconKey: "nodedotjs" },
        { name: "Express.js", iconKey: "express" },
        { name: "MongoDB", iconKey: "mongodb" },
        { name: "Mongoose", iconKey: "mongoose" },
        { name: "REST APIs" },
        { name: "Python (Basics)", iconKey: "python" },
      ],
    },
    {
      category: "Tools & Cloud",
      items: [
        { name: "Git", iconKey: "git" },
        { name: "GitHub", iconKey: "github" },
        { name: "Figma", iconKey: "figma" },
        { name: "Postman", iconKey: "postman" },
        { name: "Vercel", iconKey: "vercel" },
        { name: "Netlify", iconKey: "netlify" },
        { name: "Hostinger", iconKey: "hostinger" },
      ],
    },
  ] satisfies SkillGroup[],
  concepts: [
    "API Integration",
    "State Management",
    "Component Reusability",
    "Performance Optimization",
    "CI/CD Basics",
    "Responsive Design",
  ],
  experience: [
    {
      role: "Full-Stack Developer",
      company: "Xorticantechlogic Pvt Ltd",
      period: "May 2026 – Current",
      highlights: [
        "Developed full-stack web applications, CRM platforms, and client-facing projects with React.js, Next.js, Tailwind CSS, and REST APIs.",
        "Integrated REST APIs for dynamic data handling, CRUD operations, authentication, and frontend business workflows.",
        "Built reusable, scalable UI components for dashboards, forms, tables, and interactive management interfaces.",
        "Led and coordinated development tasks by assigning work, reviewing completed tasks, and supporting team delivery.",
      ],
    },
    {
      role: "MERN Stack Developer Intern",
      company: "Xplore Intellects Pvt Ltd",
      period: "Jan 2026 – Apr 2026",
      highlights: [
        "Integrated REST APIs to connect React.js and Next.js frontend applications with backend services.",
        "Contributed to real-time client projects across full-stack development, debugging, and API integration.",
        "Converted Figma designs into responsive web interfaces with reusable components and modern animations.",
      ],
    },
  ] satisfies ResumeExperience[],
  projects: [
    {
      title: "Trending Jewellers",
      subtitle: "E-commerce Web Application",
      tech: ["Next.js", "React.js", "Tailwind CSS", "REST APIs"],
      highlights: [
        "Responsive e-commerce store with dynamic product pages, categories, pricing & related items.",
        "Search, filtering, image galleries, sliders, tabs & reusable Figma-to-code UI.",
      ],
    },
    {
      title: "Developer Portfolio",
      subtitle: "Interactive 3D WebGL Showcase",
      tech: ["React.js", "Three.js", "Vercel"],
      url: "https://premium-portfolio-inky-two.vercel.app/",
      highlights: [
        "Interactive portfolio with Three.js 3D WebGL visuals deployed on Vercel.",
        "Structured sections for selected projects, career journey, credentials & resume download.",
      ],
    },
    {
      title: "Institute CRM",
      subtitle: "Lead & Follow-Up Management System",
      tech: ["MongoDB", "Express.js", "React.js", "Node.js"],
      highlights: [
        "Full-stack MERN CRM to capture institute leads and manage ongoing follow-ups.",
        "RESTful backend endpoints & interactive React dashboards for lead tracking.",
      ],
    },
  ] satisfies ResumeProject[],
  education: {
    degree: "B.Sc Computer Science",
    institution: "Sri Ramakrishna Mission Vidyalaya College of Arts and Science",
    period: "2022 – 2025",
  },
  certification: {
    title: "MERN Stack Development",
    institution: "KGiSL Micro College",
    period: "Jun 2025 – Dec 2025",
  },
} as const;
