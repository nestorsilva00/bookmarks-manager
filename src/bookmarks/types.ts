export type ViewMode = "grid" | "list";

export type TagTone = "blue" | "indigo" | "green" | "orange" | "peach";

export type NavigationIcon = "bookmark" | "star" | "clock" | "history" | "trash";

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  collection: string;
  tags: string[];
  preview: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export type SeedBookmark = Omit<Bookmark, "createdAt" | "updatedAt">;

export interface Collection {
  name: string;
  count: number;
  color: string;
}

export interface NavigationItem {
  label: string;
  icon: NavigationIcon;
  count?: number;
}

export interface FilterTag {
  label: string;
  tone: TagTone;
}

export interface BookmarkLibrary {
  bookmarks: Bookmark[];
  collections: Collection[];
  filterTags: FilterTag[];
  navigationItems: NavigationItem[];
}

export interface CreateBookmarkInput {
  url: string;
  title?: string;
  collection?: string;
  preview?: string;
  isFavorite?: boolean;
  tags?: string[];
}

export interface BookmarkListOptions {
  query?: string;
}

export interface BookmarkRepository {
  count(): number;
  list(options?: BookmarkListOptions): Bookmark[];
  findById(id: string): Bookmark | null;
  insert(bookmark: Bookmark): Bookmark | null;
  setFavorite(id: string, isFavorite: boolean): Bookmark | null;
}

export interface BookmarkService {
  getLibrary(options?: BookmarkListOptions): BookmarkLibrary;
  toggleFavorite(id: string): Bookmark;
  createBookmark(input: CreateBookmarkInput): Bookmark;
}

export interface MarklyApplication {
  bookmarks: BookmarkService;
  dbPath: string;
  close(): void;
}

export interface BookmarksApi {
  getLibrary(): Promise<BookmarkLibrary>;
  createBookmark(input: CreateBookmarkInput): Promise<Bookmark>;
  toggleFavorite(id: string): Promise<Bookmark>;
}

export interface MarklyBridge {
  platform: "desktop";
  app: {
    getInfo(): Promise<{ ok: boolean; dbPath: string; platform: string }>;
  };
  bookmarks: BookmarksApi;
}
