import { X } from "lucide-react";
import { IconButton } from "./IconButton.js";

interface DeleteCollectionDialogProps {
  collectionName: string;
  bookmarkCount: number;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (collectionName: string) => void | Promise<void>;
}

export function DeleteCollectionDialog({
  collectionName,
  bookmarkCount,
  isOpen,
  onClose,
  onConfirm,
}: DeleteCollectionDialogProps) {
  if (!isOpen) {
    return null;
  }

  const description =
    bookmarkCount > 0
      ? `Bookmarks in this collection will move to Read Later.`
      : "This collection is empty.";

  return (
    <div className="dialog-backdrop" role="presentation">
      <section
        aria-labelledby="delete-collection-title"
        aria-modal="true"
        className="bookmark-dialog"
        role="dialog"
      >
        <div className="dialog-heading">
          <div>
            <h2 id="delete-collection-title">Delete Collection</h2>
            <p>{description}</p>
          </div>
          <IconButton label="Close dialog" onClick={onClose}>
            <X size={18} />
          </IconButton>
        </div>

        <div className="delete-collection-summary">
          <strong>{collectionName}</strong>
          <span>{bookmarkCount.toLocaleString()} bookmarks</span>
        </div>

        <div className="dialog-actions">
          <button className="secondary-button" type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            className="secondary-button destructive-button"
            type="button"
            onClick={() => onConfirm(collectionName)}
          >
            Delete Collection
          </button>
        </div>
      </section>
    </div>
  );
}
