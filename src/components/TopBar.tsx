import { Blocks, Search, Share2, Plus } from "lucide-react";
import { IconButton } from "./IconButton.js";

interface TopBarProps {
  query: string;
  onQueryChange: (query: string) => void;
}

export function TopBar({ query, onQueryChange }: TopBarProps) {
  return (
    <header className="top-bar">
      <label className="search-field">
        <Search size={19} />
        <input
          type="search"
          placeholder="Search bookmarks, collections or tags..."
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </label>

      <div className="top-actions">
        <IconButton label="Import bookmarks">
          <Blocks size={18} />
        </IconButton>
        <IconButton label="Share collection">
          <Share2 size={18} />
        </IconButton>
        <button className="primary-button" type="button">
          <Plus size={20} />
          <span>Add Bookmark</span>
        </button>
      </div>
    </header>
  );
}
