import { ChevronDown, Grid2X2, List } from "lucide-react";
import type { ViewMode } from "../bookmarks/types.js";
import { IconButton } from "./IconButton.js";

const filters = ["All", "Tags", "Collections", "Sort by: Newest"];

interface BookmarkToolbarProps {
  viewMode: ViewMode;
  onViewModeChange: (viewMode: ViewMode) => void;
}

export function BookmarkToolbar({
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

      {filters.map((filter) => (
        <button className="select-button" type="button" key={filter}>
          <span>{filter}</span>
          <ChevronDown size={16} />
        </button>
      ))}
    </div>
  );
}
