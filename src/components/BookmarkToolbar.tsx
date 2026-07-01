import { Grid2X2, List } from "lucide-react";
import type { Collection, FilterTag, ViewMode } from "../bookmarks/types.js";
import { IconButton } from "./IconButton.js";
import { SelectMenu } from "./SelectMenu.js";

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

      <SelectMenu
        ariaLabel="Filter by tag"
        options={[
          { label: "Tags", value: "" },
          ...tags.map((tag) => ({
            label: tag.label,
            value: tag.label,
          })),
        ]}
        value={selectedTags[0] ?? ""}
        onChange={onTagSelect}
      />

      <SelectMenu
        ariaLabel="Filter by collection"
        options={[
          { label: "Collections", value: "" },
          ...collections.map((collection) => ({
            label: collection.name,
            value: collection.name,
          })),
        ]}
        value={selectedCollections[0] ?? ""}
        onChange={onCollectionSelect}
      />

      <SelectMenu
        ariaLabel="Sort bookmarks"
        options={[
          { label: "Sort by: Newest", value: "newest" },
          { label: "Sort by: Oldest", value: "oldest" },
          { label: "Sort by: Title", value: "title" },
          { label: "Sort by: Collection", value: "collection" },
        ]}
        value={sortMode}
        onChange={(value) => onSortChange(value as SortMode)}
      />
    </div>
  );
}
