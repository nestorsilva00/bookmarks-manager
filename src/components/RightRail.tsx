import {
  Bookmark,
  ChevronDown,
  ChevronRight,
  Database,
  Layers3,
  Plus,
  ShieldCheck,
  Sparkles,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { CSSProperties, PropsWithChildren } from "react";

import type { Collection, FilterTag } from "../bookmarks/types.js";
import { Chip } from "./Chip.js";
import { IconButton } from "./IconButton.js";

const benefits: Array<{ label: string; icon: LucideIcon }> = [
  { label: "Lightning Fast Search", icon: Zap },
  { label: "Smart Collections", icon: Layers3 },
  { label: "Privacy First", icon: ShieldCheck },
  { label: "Local SQLite Library", icon: Database },
];

type CollectionColorStyle = CSSProperties & {
  "--collection-color": string;
};

interface RightRailProps {
  collections: Collection[];
  tags: FilterTag[];
}

export function RightRail({ collections, tags }: RightRailProps) {
  return (
    <aside className="right-rail" aria-label="Bookmark details and filters">
      <section className="promo-card">
        <span className="promo-icon">
          <Bookmark size={25} fill="currentColor" />
        </span>
        <h2>Your bookmarks, beautifully organized.</h2>
        <p>Markly helps you save, organize, and find the content that matters.</p>
        <ul>
          {benefits.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <li key={benefit.label}>
                <Icon size={15} />
                <span>{benefit.label}</span>
              </li>
            );
          })}
        </ul>
        <Sparkles className="promo-spark" size={120} />
      </section>

      <section className="filters-card">
        <div className="filters-heading">
          <h2>Filters</h2>
          <button type="button">Clear all</button>
        </div>

        <FilterGroup title="Tags" actionLabel="Add tag filter">
          <div className="chip-row">
            {tags.map((tag) => (
              <Chip key={tag.label} tone={tag.tone}>
                {tag.label}
              </Chip>
            ))}
            <button className="more-chip" type="button">
              <span>More</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </FilterGroup>

        <FilterGroup title="Collections" actionLabel="Add collection filter">
          <div className="compact-list">
            {collections.map((collection) => (
              <div className="compact-list-item" key={collection.name}>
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
              </div>
            ))}
          </div>
          <button className="show-more-button" type="button">
            Show more
          </button>
        </FilterGroup>

        <FilterSelect label="Date Added" value="Any time" />
        <FilterSelect label="Source" value="All sources" />
      </section>
    </aside>
  );
}

interface FilterGroupProps extends PropsWithChildren {
  title: string;
  actionLabel: string;
}

function FilterGroup({ title, actionLabel, children }: FilterGroupProps) {
  return (
    <div className="filter-group">
      <div className="filter-group-title">
        <h3>{title}</h3>
        <IconButton label={actionLabel} className="small-icon-button">
          <Plus size={17} />
        </IconButton>
      </div>
      {children}
    </div>
  );
}

interface FilterSelectProps {
  label: string;
  value: string;
}

function FilterSelect({ label, value }: FilterSelectProps) {
  return (
    <label className="filter-select">
      <span>{label}</span>
      <button type="button">
        <span>{value}</span>
        <ChevronDown size={16} />
      </button>
    </label>
  );
}
