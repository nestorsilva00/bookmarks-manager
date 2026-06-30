import { X } from "lucide-react";
import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import {
  collectionColorPalette,
  defaultCollectionIcon,
} from "../bookmarks/bookmarkMetadata.js";
import type { CreateCollectionInput } from "../bookmarks/types.js";
import { CollectionIcon } from "./CollectionIcon.js";
import { CollectionIconPicker } from "./CollectionIconPicker.js";
import { IconButton } from "./IconButton.js";

interface CreateCollectionDialogProps {
  isOpen: boolean;
  initialColor?: string;
  initialIcon?: string;
  initialName?: string;
  title?: string;
  description?: string;
  submitLabel?: string;
  onClose: () => void;
  onSubmit: (input: CreateCollectionInput) => void | Promise<void>;
}

export function CreateCollectionDialog({
  isOpen,
  initialColor = collectionColorPalette[0],
  initialIcon = defaultCollectionIcon,
  initialName = "",
  title = "New Collection",
  description = "Create a collection for your local library.",
  submitLabel = "Create Collection",
  onClose,
  onSubmit,
}: CreateCollectionDialogProps) {
  const [color, setColor] = useState(initialColor);
  const [icon, setIcon] = useState(initialIcon);
  const [name, setName] = useState(initialName);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setColor(initialColor);
    setIcon(initialIcon);
    setName(initialName);
  }, [initialColor, initialIcon, initialName, isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    await onSubmit({
      color,
      icon,
      name: name.trim(),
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
              value={name}
              name="name"
              placeholder="Reading Queue"
              required
              onChange={(event) => setName(event.target.value)}
            />
          </label>

          <div className="collection-appearance-grid">
            <div className="collection-form-field">
              <span className="collection-field-label">Icon</span>
              <div className="collection-icon-picker-row">
                <CollectionIconPicker color={color} value={icon} onChange={setIcon} />
                <div className="collection-icon-meta">
                  <strong>Choose icon</strong>
                  <span>{icon}</span>
                </div>
              </div>
            </div>

            <div className="collection-form-field">
              <span className="collection-field-label">Color</span>
              <div
                className="collection-color-options"
                role="radiogroup"
                aria-label="Collection color"
              >
                {collectionColorPalette.map((optionColor) => {
                  const isSelected = color === optionColor;

                  return (
                    <button
                      aria-checked={isSelected}
                      className={`collection-color-swatch${isSelected ? " is-selected" : ""}`}
                      key={optionColor}
                      role="radio"
                      type="button"
                      onClick={() => setColor(optionColor)}
                    >
                      <span
                        className="collection-color-swatch-fill"
                        style={{ backgroundColor: optionColor }}
                      />
                    </button>
                  );
                })}

                <label className="collection-custom-color">
                  <input
                    aria-label="Custom collection color"
                    type="color"
                    value={color}
                    onChange={(event) => setColor(event.target.value)}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="collection-preview-card">
            <span
              className="collection-icon-badge collection-icon-badge--preview"
              style={
                {
                  "--collection-color": color,
                } as CSSProperties
              }
            >
              <CollectionIcon icon={icon} size={16} />
            </span>
            <div className="collection-preview-copy">
              <strong>{name.trim() || "New Collection"}</strong>
              <span>{color.toUpperCase()}</span>
            </div>
          </div>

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
