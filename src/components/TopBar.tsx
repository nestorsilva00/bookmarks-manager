import { Blocks, Search, Share2, Plus } from "lucide-react";
import type { ChangeEvent } from "react";
import { IconButton } from "./IconButton.js";

interface TopBarProps {
  query: string;
  onAddBookmark: () => void;
  onImportBookmarks: (file: File) => void | Promise<void>;
  onQueryChange: (query: string) => void;
  onShareCollection: () => void | Promise<void>;
}

export function TopBar({
  query,
  onAddBookmark,
  onImportBookmarks,
  onQueryChange,
  onShareCollection,
}: TopBarProps) {
  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (file) {
      await onImportBookmarks(file);
      event.target.value = "";
    }
  };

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
        <label className="import-button">
          <Blocks size={18} />
          <span className="sr-only">Import bookmarks</span>
          <input
            accept=".json,.txt,.csv,.html,.htm"
            aria-label="Import bookmarks"
            onChange={handleImport}
            type="file"
          />
        </label>
        <IconButton label="Copy visible bookmarks" onClick={onShareCollection}>
          <Share2 size={18} />
        </IconButton>
        <button className="primary-button" type="button" onClick={onAddBookmark}>
          <Plus size={20} />
          <span>Add Bookmark</span>
        </button>
      </div>
    </header>
  );
}
