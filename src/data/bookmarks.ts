import type { Collection, FilterTag, NavigationItem, SeedBookmark } from "../bookmarks/types.js";

export const collections = [
  { name: "UI Inspiration", count: 120, color: "#2f6fff", icon: "FaStar" },
  { name: "Development", count: 340, color: "#9b46ff", icon: "FaCode" },
  { name: "Design Systems", count: 86, color: "#f54fac", icon: "FaPalette" },
  { name: "Productivity", count: 98, color: "#35c878", icon: "FaBolt" },
  { name: "Read Later", count: 55, color: "#ff9f43", icon: "FaClock" },
] satisfies Collection[];

export const navigationItems = [
  { label: "All Bookmarks", count: 1284, icon: "bookmark" },
  { label: "Favorites", count: 128, icon: "star" },
  { label: "Recently Added", icon: "clock" },
  { label: "Recently Used", icon: "history" },
  { label: "Trash", icon: "trash" },
] satisfies NavigationItem[];

export const filterTags = [
  { label: "UI Inspiration", tone: "blue" },
  { label: "Development", tone: "indigo" },
  { label: "Design Systems", tone: "green" },
  { label: "Productivity", tone: "orange" },
  { label: "Read Later", tone: "peach" },
] satisfies FilterTag[];

export const bookmarks = [
  {
    id: "ux-principles",
    title: "UX Principles for Delightful Experiences",
    url: "uxdesign.cc",
    collection: "UI Inspiration",
    tags: ["UI Inspiration", "UX", "Research"],
    preview: "ux",
    isFavorite: true,
  },
  {
    id: "nextjs-framework",
    title: "Next.js - The React Framework",
    url: "nextjs.org",
    collection: "Development",
    tags: ["Development", "React"],
    preview: "next",
    isFavorite: false,
  },
  {
    id: "design-systems",
    title: "Building Design Systems",
    url: "bradfrost.com",
    collection: "Design Systems",
    tags: ["Design Systems", "Patterns"],
    preview: "systems",
    isFavorite: true,
  },
  {
    id: "tailwind-css",
    title: "Tailwind CSS - Rapidly build modern websites",
    url: "tailwindcss.com",
    collection: "Development",
    tags: ["Development", "CSS"],
    preview: "tailwind",
    isFavorite: false,
  },
  {
    id: "pomodoro",
    title: "The Pomodoro Technique",
    url: "pomofocus.io",
    collection: "Productivity",
    tags: ["Productivity", "Focus"],
    preview: "pomodoro",
    isFavorite: false,
  },
  {
    id: "second-brain",
    title: "Why Every Designer Needs a Second Brain",
    url: "fortelabs.co",
    collection: "Read Later",
    tags: ["Read Later", "Notes"],
    preview: "brain",
    isFavorite: false,
  },
  {
    id: "color-systems",
    title: "Color Systems That Scale",
    url: "refactoringui.com",
    collection: "UI Inspiration",
    tags: ["UI Inspiration", "Color"],
    preview: "color",
    isFavorite: true,
  },
  {
    id: "gsap-docs",
    title: "GSAP Documentation - GreenSock",
    url: "greensock.com",
    collection: "Development",
    tags: ["Development", "Animation"],
    preview: "gsap",
    isFavorite: false,
  },
  {
    id: "flexbox-guide",
    title: "A Complete Guide to Flexbox",
    url: "css-tricks.com",
    collection: "Development",
    tags: ["Development", "CSS"],
    preview: "flexbox",
    isFavorite: false,
  },
] satisfies SeedBookmark[];
