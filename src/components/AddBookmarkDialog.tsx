import { X } from "lucide-react";
import type { FormEvent } from "react";
import type { Collection, CreateBookmarkInput } from "../bookmarks/types.js";
import { IconButton } from "./IconButton.js";

interface AddBookmarkDialogProps {
  collections: Collection[];
  defaultCollection?: string;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (input: CreateBookmarkInput) => void | Promise<void>;
}

export function AddBookmarkDialog({
  collections,
  defaultCollection = "Read Later",
  isOpen,
  onClose,
  onSubmit,
}: AddBookmarkDialogProps) {
  if (!isOpen) {
    return null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const tags = String(formData.get("tags") ?? "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    await onSubmit({
      collection: String(formData.get("collection") || defaultCollection),
      tags,
      title: String(formData.get("title") ?? "").trim(),
      url: String(formData.get("url") ?? "").trim(),
    });
  };

  return (
    <div className="dialog-backdrop" role="presentation">
      <section
        aria-labelledby="add-bookmark-title"
        aria-modal="true"
        className="bookmark-dialog"
        role="dialog"
      >
        <div className="dialog-heading">
          <div>
            <h2 id="add-bookmark-title">Add Bookmark</h2>
            <p>Save a link to your local library.</p>
          </div>
          <IconButton label="Close dialog" onClick={onClose}>
            <X size={18} />
          </IconButton>
        </div>

        <form className="bookmark-form" onSubmit={handleSubmit}>
          <label>
            <span>URL</span>
            <input autoFocus name="url" placeholder="https://example.com" required />
          </label>

          <label>
            <span>Title</span>
            <input name="title" placeholder="Optional title" />
          </label>

          <label>
            <span>Collection</span>
            <input
              defaultValue={defaultCollection}
              list="bookmark-collections"
              name="collection"
              placeholder="Read Later"
            />
            <datalist id="bookmark-collections">
              {collections.map((collection) => (
                <option key={collection.name} value={collection.name} />
              ))}
            </datalist>
          </label>

          <label>
            <span>Tags</span>
            <input name="tags" placeholder="design, research, css" />
          </label>

          <div className="dialog-actions">
            <button className="secondary-button" type="button" onClick={onClose}>
              Cancel
            </button>
            <button className="primary-button" type="submit">
              <span>Save Bookmark</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
