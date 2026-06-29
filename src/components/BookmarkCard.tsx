import { MoreVertical, Star } from "lucide-react";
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
  onFavoriteToggle: (bookmarkId: string) => void | Promise<void>;
}

export function BookmarkCard({ bookmark, onFavoriteToggle }: BookmarkCardProps) {
  return (
    <article className="bookmark-card">
      <PreviewArt variant={bookmark.preview} />

      <div className="bookmark-card-body">
        <div className="bookmark-card-heading">
          <h2>{bookmark.title}</h2>
          <IconButton label={`More actions for ${bookmark.title}`}>
            <MoreVertical size={18} />
          </IconButton>
        </div>

        <p>{bookmark.url}</p>

        <div className="bookmark-card-footer">
          <Chip tone={collectionTones[bookmark.collection] ?? "blue"}>
            {bookmark.collection}
          </Chip>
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
        </div>
      </div>
    </article>
  );
}
