import { X } from "lucide-react";
import type { Bookmark } from "../bookmarks/types.js";
import { IconButton } from "./IconButton.js";

interface DeleteBookmarkDialogProps {
  bookmark: Bookmark | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (bookmarkId: string) => void | Promise<void>;
}

export function DeleteBookmarkDialog({
  bookmark,
  isOpen,
  onClose,
  onConfirm,
}: DeleteBookmarkDialogProps) {
  if (!isOpen || !bookmark) {
    return null;
  }

  return (
    <div className="dialog-backdrop" role="presentation">
      <section
        aria-labelledby="delete-bookmark-title"
        aria-modal="true"
        className="bookmark-dialog"
        role="dialog"
      >
        <div className="dialog-heading">
          <div>
            <h2 id="delete-bookmark-title">Delete Bookmark</h2>
            <p>This bookmark will be removed from your local library.</p>
          </div>
          <IconButton label="Close dialog" onClick={onClose}>
            <X size={18} />
          </IconButton>
        </div>

        <div className="delete-bookmark-summary">
          <strong>{bookmark.title}</strong>
          <span>{bookmark.url}</span>
        </div>

        <div className="dialog-actions">
          <button className="secondary-button" type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            className="secondary-button destructive-button"
            type="button"
            onClick={() => onConfirm(bookmark.id)}
          >
            Delete Bookmark
          </button>
        </div>
      </section>
    </div>
  );
}
