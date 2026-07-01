import type { NavigationItem, TagTone } from "./types.js";

export const collectionColorPalette = [
  "#2f6fff",
  "#9b46ff",
  "#f54fac",
  "#35c878",
  "#ff9f43",
  "#0ea5a8",
  "#d946ef",
];

const collectionColors: Record<string, string> = {
  "UI Inspiration": "#2f6fff",
  Development: "#9b46ff",
  "Design Systems": "#f54fac",
  Productivity: "#35c878",
  "Read Later": "#ff9f43",
};

const collectionIcons: Record<string, string> = {
  "UI Inspiration": "FaStar",
  Development: "FaCode",
  "Design Systems": "FaPalette",
  Productivity: "FaBolt",
  "Read Later": "FaClock",
};

const tagTones = ["blue", "indigo", "green", "orange", "peach"] satisfies TagTone[];

const preferredTagTones: Record<string, TagTone> = {
  "UI Inspiration": "blue",
  Development: "indigo",
  "Design Systems": "green",
  Productivity: "orange",
  "Read Later": "peach",
};

export function getCollectionColor(collectionName: string, index = 0): string {
  return collectionColors[collectionName] ?? collectionColorPalette[index % collectionColorPalette.length];
}

export const defaultCollectionIcon = "FaFolderOpen";

export function getCollectionIcon(collectionName: string): string {
  return collectionIcons[collectionName] ?? defaultCollectionIcon;
}

export function getTagTone(tagName: string, index = 0): TagTone {
  return preferredTagTones[tagName] ?? tagTones[index % tagTones.length];
}

export const navigationItems = [
  { label: "All Bookmarks", icon: "bookmark" },
  { label: "Favorites", icon: "star" },
  { label: "Recently Added", icon: "clock" },
  { label: "Recently Used", icon: "history" },
  { label: "Trash", icon: "trash" },
  { label: "Settings", icon: "settings" },
] satisfies NavigationItem[];
