const collectionPalette = [
  "#2f6fff",
  "#9b46ff",
  "#f54fac",
  "#35c878",
  "#ff9f43",
  "#0ea5a8",
  "#d946ef",
];

const collectionColors = {
  "UI Inspiration": "#2f6fff",
  Development: "#9b46ff",
  "Design Systems": "#f54fac",
  Productivity: "#35c878",
  "Read Later": "#ff9f43",
};

const tagTones = ["blue", "indigo", "green", "orange", "peach"];

const preferredTagTones = {
  "UI Inspiration": "blue",
  Development: "indigo",
  "Design Systems": "green",
  Productivity: "orange",
  "Read Later": "peach",
};

export function getCollectionColor(collectionName, index = 0) {
  return collectionColors[collectionName] ?? collectionPalette[index % collectionPalette.length];
}

export function getTagTone(tagName, index = 0) {
  return preferredTagTones[tagName] ?? tagTones[index % tagTones.length];
}

export const navigationItems = [
  { label: "All Bookmarks", icon: "bookmark" },
  { label: "Favorites", icon: "star" },
  { label: "Recently Added", icon: "clock" },
  { label: "Recently Used", icon: "history" },
  { label: "Trash", icon: "trash" },
];
