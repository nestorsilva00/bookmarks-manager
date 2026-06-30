import {
  Bookmark,
  ChevronDown,
  Clock3,
  History,
  Pencil,
  Plus,
  Star,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { useState, type CSSProperties } from "react";

import type { Collection, NavigationIcon, NavigationItem } from "../bookmarks/types.js";
import { CollectionIcon } from "./CollectionIcon.js";
import { IconButton } from "./IconButton.js";

const navIcons = {
  bookmark: Bookmark,
  star: Star,
  clock: Clock3,
  history: History,
  trash: Trash2,
} satisfies Record<NavigationIcon, LucideIcon>;

type CollectionAppearanceStyle = CSSProperties & {
  "--collection-color": string;
};

interface SidebarProps {
  collections: Collection[];
  navigationItems: NavigationItem[];
  activeSection: string;
  onAddCollection: () => void;
  onDeleteCollection: (collection: Collection) => void;
  onEditCollection: (collection: Collection) => void;
  onBrandMenu: () => void;
  onSectionChange: (section: string) => void;
}

export function Sidebar({
  collections,
  navigationItems,
  activeSection,
  onAddCollection,
  onDeleteCollection,
  onEditCollection,
  onBrandMenu,
  onSectionChange,
}: SidebarProps) {
  const [isPrimaryExpanded, setIsPrimaryExpanded] = useState(true);
  const [isCollectionsExpanded, setIsCollectionsExpanded] = useState(true);

  return (
    <aside className="sidebar-panel" aria-label="Bookmark navigation">
      <div className="brand-row">
        <span className="brand-mark">
          <Bookmark size={20} fill="currentColor" />
        </span>
        <strong>Markly</strong>
      </div>

      <section className="sidebar-list-section sidebar-list-section--primary">
        <div className="sidebar-section-title">
          <button
            aria-controls="sidebar-primary-nav"
            aria-expanded={isPrimaryExpanded}
            className="sidebar-toggle-button"
            type="button"
            onClick={() => setIsPrimaryExpanded((currentValue) => !currentValue)}
          >
            <span>Library</span>
            <ChevronDown
              className={isPrimaryExpanded ? "" : "is-collapsed"}
              size={16}
            />
          </button>
        </div>

        <nav
          className="nav-list"
          id="sidebar-primary-nav"
          aria-label="Primary"
          hidden={!isPrimaryExpanded}
        >
          {navigationItems.map((item) => {
            const Icon = navIcons[item.icon] ?? Bookmark;
            const isActive = item.label === activeSection;

            return (
              <button
                className={`nav-item ${isActive ? "is-active" : ""}`}
                type="button"
                key={item.label}
                onClick={() => onSectionChange(item.label)}
                aria-pressed={isActive}
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {item.count ? <b>{item.count.toLocaleString()}</b> : null}
              </button>
            );
          })}
        </nav>
      </section>

      <section className="sidebar-section sidebar-list-section sidebar-list-section--collections">
        <div className="sidebar-section-title">
          <button
            aria-controls="sidebar-collections-nav"
            aria-expanded={isCollectionsExpanded}
            className="sidebar-toggle-button"
            type="button"
            onClick={() => setIsCollectionsExpanded((currentValue) => !currentValue)}
          >
            <span>Collections</span>
            <ChevronDown
              className={isCollectionsExpanded ? "" : "is-collapsed"}
              size={16}
            />
          </button>
        </div>

        <div
          className="collection-list"
          id="sidebar-collections-nav"
          hidden={!isCollectionsExpanded}
        >
          <button
            className="collection-create-button"
            type="button"
            onClick={onAddCollection}
          >
            <span>New Collection</span>
            <Plus size={18} />
          </button>
          <div className="collection-scroll-region">
            {collections.map((collection) => {
              const isActive = activeSection === collection.name;
              const isProtectedCollection = collection.name === "Read Later";

              return (
                <div
                  className={`collection-row ${isActive ? "is-active" : ""}`}
                  key={collection.name}
                >
                  <button
                    className={`collection-item ${isActive ? "is-active" : ""}`}
                    type="button"
                    onClick={() => onSectionChange(collection.name)}
                    aria-pressed={isActive}
                  >
                    <span
                      className="collection-icon-badge"
                      style={
                        {
                          "--collection-color": collection.color,
                        } as CollectionAppearanceStyle
                      }
                    >
                      <CollectionIcon icon={collection.icon} size={14} />
                    </span>
                    <span>{collection.name}</span>
                  </button>

                  <div className="collection-item-trailing">
                    <b className="collection-item-count">{collection.count.toLocaleString()}</b>

                    <div className="collection-item-actions">
                      <IconButton
                        label={
                          isProtectedCollection
                            ? `"${collection.name}" can't be renamed`
                            : `Edit ${collection.name}`
                        }
                        className="small-icon-button collection-action-button"
                        disabled={isProtectedCollection}
                        onClick={() => onEditCollection(collection)}
                      >
                        <Pencil size={15} />
                      </IconButton>
                      <IconButton
                        label={
                          isProtectedCollection
                            ? `"${collection.name}" can't be deleted`
                            : `Delete ${collection.name}`
                        }
                        className="small-icon-button collection-action-button collection-action-button--danger"
                        disabled={isProtectedCollection}
                        onClick={() => onDeleteCollection(collection)}
                      >
                        <Trash2 size={15} />
                      </IconButton>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </aside>
  );
}
