import { MoreVertical, Star, Trash2 } from "lucide-react";
import type { Bookmark, TagTone } from "../bookmarks/types.js";
import { Chip } from "./Chip.js";
import { IconButton } from "./IconButton.js";
import { PreviewArt } from "./PreviewArt.js";

const collectionTones: Record<string, TagTone> = {
  "UI Inspiration": "blue",
  Development: "indigo",
  "Design Systems": "green",
  Productivity: "orange",
  "Read Later": "peach",
};

interface BookmarkCardProps {
  bookmark: Bookmark;
  onDelete: (bookmark: Bookmark) => void | Promise<void>;
  onFavoriteToggle: (bookmarkId: string) => void | Promise<void>;
  onMoreActions: (bookmark: Bookmark) => void | Promise<void>;
}

export function BookmarkCard({
  bookmark,
  onDelete,
  onFavoriteToggle,
  onMoreActions,
}: BookmarkCardProps) {
  return (
    <article className="bookmark-card">
      <PreviewArt imageUrl={bookmark.imageUrl} variant={bookmark.preview} />

      <div className="bookmark-card-body">
        <div className="bookmark-card-heading">
          <h2>{bookmark.title}</h2>
          <IconButton
            label={`Copy URL for ${bookmark.title}`}
            onClick={() => onMoreActions(bookmark)}
          >
            <MoreVertical size={18} />
          </IconButton>
        </div>

        <p>
          <a href={bookmark.url.startsWith("http") ? bookmark.url : `https://${bookmark.url}`} target="_blank" rel="noreferrer">
            {bookmark.url}
          </a>
        </p>

        <div className="bookmark-card-footer">
          <Chip tone={collectionTones[bookmark.collection] ?? "blue"}>
            {bookmark.collection}
          </Chip>
          <div className="bookmark-card-actions">
            <IconButton
              label={
                bookmark.isFavorite
                  ? `Remove ${bookmark.title} from favorites`
                  : `Add ${bookmark.title} to favorites`
              }
              className={`favorite-button ${bookmark.isFavorite ? "is-favorite" : ""}`}
              onClick={() => onFavoriteToggle(bookmark.id)}
            >
              <Star size={18} fill={bookmark.isFavorite ? "currentColor" : "none"} />
            </IconButton>
            <IconButton
              label={`Delete ${bookmark.title}`}
              className="bookmark-delete-button"
              onClick={() => onDelete(bookmark)}
            >
              <Trash2 size={18} />
            </IconButton>
          </div>
        </div>
      </div>
    </article>
  );
}
