import { X } from "lucide-react";
import type { FormEvent } from "react";
import type { CreateCollectionInput } from "../bookmarks/types.js";
import { IconButton } from "./IconButton.js";

interface CreateCollectionDialogProps {
  isOpen: boolean;
  initialName?: string;
  title?: string;
  description?: string;
  submitLabel?: string;
  onClose: () => void;
  onSubmit: (input: CreateCollectionInput) => void | Promise<void>;
}

export function CreateCollectionDialog({
  isOpen,
  initialName = "",
  title = "New Collection",
  description = "Create a collection for your local library.",
  submitLabel = "Create Collection",
  onClose,
  onSubmit,
}: CreateCollectionDialogProps) {
  if (!isOpen) {
    return null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    await onSubmit({
      name: String(formData.get("name") ?? "").trim(),
    });
  };

  return (
    <div className="dialog-backdrop" role="presentation">
      <section
        aria-labelledby="collection-dialog-title"
        aria-modal="true"
        className="bookmark-dialog"
        role="dialog"
      >
        <div className="dialog-heading">
          <div>
            <h2 id="collection-dialog-title">{title}</h2>
            <p>{description}</p>
          </div>
          <IconButton label="Close dialog" onClick={onClose}>
            <X size={18} />
          </IconButton>
        </div>

        <form className="bookmark-form" onSubmit={handleSubmit}>
          <label>
            <span>Name</span>
            <input
              autoFocus
              defaultValue={initialName}
              name="name"
              placeholder="Reading Queue"
              required
            />
          </label>

          <div className="dialog-actions">
            <button className="secondary-button" type="button" onClick={onClose}>
              Cancel
            </button>
            <button className="primary-button" type="submit">
              <span>{submitLabel}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
