import {
  Bookmark,
  ChevronRight,
  Clock3,
  History,
  MoreVertical,
  Plus,
  Settings,
  Star,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import type { CSSProperties } from "react";

import type { Collection, NavigationIcon, NavigationItem } from "../bookmarks/types.js";
import { IconButton } from "./IconButton.js";

const navIcons = {
  bookmark: Bookmark,
  star: Star,
  clock: Clock3,
  history: History,
  trash: Trash2,
} satisfies Record<NavigationIcon, LucideIcon>;

type CollectionColorStyle = CSSProperties & {
  "--collection-color": string;
};

interface SidebarProps {
  collections: Collection[];
  navigationItems: NavigationItem[];
  activeSection: string;
  onAccountSettings: () => void;
  onAddCollection: () => void;
  onBrandMenu: () => void;
  onSectionChange: (section: string) => void;
  onTagsClick: () => void;
}

export function Sidebar({
  collections,
  navigationItems,
  activeSection,
  onAccountSettings,
  onAddCollection,
  onBrandMenu,
  onSectionChange,
  onTagsClick,
}: SidebarProps) {
  return (
    <aside className="sidebar-panel" aria-label="Bookmark navigation">
      <div className="brand-row">
        <span className="brand-mark">
          <Bookmark size={20} fill="currentColor" />
        </span>
        <strong>Markly</strong>
        <IconButton
          label="More workspace options"
          className="brand-menu"
          onClick={onBrandMenu}
        >
          <MoreVertical size={18} />
        </IconButton>
      </div>

      <nav className="nav-list" aria-label="Primary">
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

      <section className="sidebar-section">
        <div className="sidebar-section-title">
          <h2>Collections</h2>
          <IconButton
            label="Add collection"
            className="small-icon-button"
            onClick={onAddCollection}
          >
            <Plus size={18} />
          </IconButton>
        </div>

        <div className="collection-list">
          {collections.map((collection) => (
            <button
              className={`collection-item ${
                activeSection === collection.name ? "is-active" : ""
              }`}
              type="button"
              key={collection.name}
              onClick={() => onSectionChange(collection.name)}
              aria-pressed={activeSection === collection.name}
            >
              <span
                className="collection-dot"
                style={
                  {
                    "--collection-color": collection.color,
                  } as CollectionColorStyle
                }
              />
              <span>{collection.name}</span>
              <b>{collection.count}</b>
            </button>
          ))}
        </div>
      </section>

      <button className="tags-link" type="button" onClick={onTagsClick}>
        <span>Tags</span>
        <ChevronRight size={18} />
      </button>

      <div className="user-card">
        <span className="avatar" aria-hidden="true">
          DK
        </span>
        <span>
          <strong>Daniel K.</strong>
          <small>Pro Plan</small>
        </span>
        <IconButton
          label="Account settings"
          className="small-icon-button"
          onClick={onAccountSettings}
        >
          <Settings size={18} />
        </IconButton>
      </div>
    </aside>
  );
}
