import { ChevronDown, Grid2X2, List } from "lucide-react";
import type { Collection, FilterTag, ViewMode } from "../bookmarks/types.js";
import { IconButton } from "./IconButton.js";

export type SortMode = "newest" | "oldest" | "title" | "collection";

interface BookmarkToolbarProps {
  collections: Collection[];
  selectedCollections: string[];
  selectedTags: string[];
  sortMode: SortMode;
  tags: FilterTag[];
  onClearFilters: () => void;
  onCollectionSelect: (collection: string) => void;
  onSortChange: (sortMode: SortMode) => void;
  onTagSelect: (tag: string) => void;
  viewMode: ViewMode;
  onViewModeChange: (viewMode: ViewMode) => void;
}

export function BookmarkToolbar({
  collections,
  selectedCollections,
  selectedTags,
  sortMode,
  tags,
  onClearFilters,
  onCollectionSelect,
  onSortChange,
  onTagSelect,
  viewMode,
  onViewModeChange,
}: BookmarkToolbarProps) {
  return (
    <div className="bookmark-toolbar" aria-label="Bookmark controls">
      <div className="view-toggle" role="group" aria-label="View mode">
        <IconButton
          label="Grid view"
          isActive={viewMode === "grid"}
          onClick={() => onViewModeChange("grid")}
        >
          <Grid2X2 size={17} />
        </IconButton>
        <IconButton
          label="List view"
          isActive={viewMode === "list"}
          onClick={() => onViewModeChange("list")}
        >
          <List size={18} />
        </IconButton>
      </div>

      <button className="select-button" type="button" onClick={onClearFilters}>
        <span>All</span>
      </button>

      <label className="select-control">
        <select
          aria-label="Filter by tag"
          value={selectedTags[0] ?? ""}
          onChange={(event) => onTagSelect(event.target.value)}
        >
          <option value="">Tags</option>
          {tags.map((tag) => (
            <option key={tag.label} value={tag.label}>
              {tag.label}
            </option>
          ))}
        </select>
        <ChevronDown size={16} />
      </label>

      <label className="select-control">
        <select
          aria-label="Filter by collection"
          value={selectedCollections[0] ?? ""}
          onChange={(event) => onCollectionSelect(event.target.value)}
        >
          <option value="">Collections</option>
          {collections.map((collection) => (
            <option key={collection.name} value={collection.name}>
              {collection.name}
            </option>
          ))}
        </select>
        <ChevronDown size={16} />
      </label>

      <label className="select-control">
        <select
          aria-label="Sort bookmarks"
          value={sortMode}
          onChange={(event) => onSortChange(event.target.value as SortMode)}
        >
          <option value="newest">Sort by: Newest</option>
          <option value="oldest">Sort by: Oldest</option>
          <option value="title">Sort by: Title</option>
          <option value="collection">Sort by: Collection</option>
        </select>
        <ChevronDown size={16} />
      </label>
    </div>
  );
}
