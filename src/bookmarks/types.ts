import type {
  LlmSettingsApi,
  LlmSettingsService,
} from "../llm/types.js";

export type ViewMode = "grid" | "list";

export type TagTone = "blue" | "indigo" | "green" | "orange" | "peach";

export type NavigationIcon =
  | "bookmark"
  | "star"
  | "clock"
  | "history"
  | "trash"
  | "settings";

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  collection: string;
  tags: string[];
  preview: string;
  imageUrl: string | null;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export type SeedBookmark = Omit<Bookmark, "createdAt" | "imageUrl" | "updatedAt"> & {
  imageUrl?: string | null;
};

export interface Collection {
  name: string;
  count: number;
  color: string;
  icon: string;
}

export interface StoredCollection {
  name: string;
  createdAt: string;
  color: null | string;
  icon: null | string;
  sortOrder: number;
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
  imageUrl?: string | null;
  isFavorite?: boolean;
  tags?: string[];
}

export interface CreateCollectionInput {
  name: string;
  color?: string;
  icon?: string;
}

export interface UpdateCollectionInput {
  currentName: string;
  name: string;
  color?: string;
  icon?: string;
}

export interface ReorderCollectionsInput {
  names: string[];
}

export interface DeleteCollectionResult {
  deletedName: string;
  movedBookmarkCount: number;
  reassignedCollection: Collection | null;
}

export interface DeleteBookmarkResult {
  deletedId: string;
  deletedTitle: string;
}

export interface BookmarkListOptions {
  query?: string;
}

export interface BookmarkRepository {
  count(): number;
  countByCollection(collection: string): number;
  list(options?: BookmarkListOptions): Bookmark[];
  findById(id: string): Bookmark | null;
  insert(bookmark: Bookmark): Bookmark | null;
  remove(id: string): Bookmark | null;
  reassignCollection(currentName: string, nextName: string): number;
  setFavorite(id: string, isFavorite: boolean): Bookmark | null;
}

export interface CollectionRepository {
  list(): StoredCollection[];
  findByName(name: string): StoredCollection | null;
  insert(collection: StoredCollection): StoredCollection | null;
  ensure(name: string, createdAt?: string): void;
  remove(name: string): void;
  reorder(names: string[]): void;
  update(
    currentName: string,
    collection: Pick<StoredCollection, "color" | "icon" | "name">,
  ): StoredCollection | null;
}

export interface BookmarkService {
  getLibrary(options?: BookmarkListOptions): BookmarkLibrary;
  toggleFavorite(id: string): Bookmark;
  createBookmark(input: CreateBookmarkInput): Promise<Bookmark>;
  deleteBookmark(id: string): DeleteBookmarkResult;
  createCollection(input: CreateCollectionInput): Collection;
  updateCollection(input: UpdateCollectionInput): Collection;
  reorderCollections(input: ReorderCollectionsInput): Collection[];
  deleteCollection(name: string): DeleteCollectionResult;
}

export interface MarklyApplication {
  bookmarks: BookmarkService;
  llmSettings: LlmSettingsService;
  dbPath: string;
  close(): void;
}

export interface BookmarksApi {
  getLibrary(): Promise<BookmarkLibrary>;
  createBookmark(input: CreateBookmarkInput): Promise<Bookmark>;
  deleteBookmark(id: string): Promise<DeleteBookmarkResult>;
  createCollection(input: CreateCollectionInput): Promise<Collection>;
  updateCollection(input: UpdateCollectionInput): Promise<Collection>;
  reorderCollections(input: ReorderCollectionsInput): Promise<Collection[]>;
  deleteCollection(name: string): Promise<DeleteCollectionResult>;
  toggleFavorite(id: string): Promise<Bookmark>;
}

export interface MarklyClientApi extends BookmarksApi, LlmSettingsApi {}

export interface MarklyBridge {
  platform: "desktop";
  app: {
    getInfo(): Promise<{ ok: boolean; dbPath: string; platform: string }>;
  };
  bookmarks: BookmarksApi;
  llmSettings: LlmSettingsApi;
}
