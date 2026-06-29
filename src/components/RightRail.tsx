import {
  Bookmark,
  ChevronDown,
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

export type DateFilter = "any" | "today" | "week" | "month" | "older";
export type SourceFilter = "all" | string;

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
  dateFilter: DateFilter;
  selectedCollections: string[];
  selectedTags: string[];
  sourceFilter: SourceFilter;
  sourceOptions: string[];
  tags: FilterTag[];
  onClearFilters: () => void;
  onCollectionToggle: (collection: string) => void;
  onDateFilterChange: (filter: DateFilter) => void;
  onSourceFilterChange: (filter: SourceFilter) => void;
  onTagToggle: (tag: string) => void;
}

export function RightRail({
  collections,
  dateFilter,
  selectedCollections,
  selectedTags,
  sourceFilter,
  sourceOptions,
  tags,
  onClearFilters,
  onCollectionToggle,
  onDateFilterChange,
  onSourceFilterChange,
  onTagToggle,
}: RightRailProps) {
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
          <button type="button" onClick={onClearFilters}>
            Clear all
          </button>
        </div>

        <FilterGroup title="Tags" actionLabel="Clear tag filters" onAction={() => onTagToggle("")}>
          <div className="chip-row">
            {tags.map((tag) => (
              <button
                className={`chip-button ${
                  selectedTags.includes(tag.label) ? "is-selected" : ""
                }`}
                key={tag.label}
                type="button"
                onClick={() => onTagToggle(tag.label)}
              >
                <Chip tone={tag.tone}>{tag.label}</Chip>
              </button>
            ))}
          </div>
        </FilterGroup>

        <FilterGroup
          title="Collections"
          actionLabel="Clear collection filters"
          onAction={() => onCollectionToggle("")}
        >
          <div className="compact-list">
            {collections.map((collection) => (
              <button
                className={`compact-list-item ${
                  selectedCollections.includes(collection.name) ? "is-selected" : ""
                }`}
                key={collection.name}
                type="button"
                onClick={() => onCollectionToggle(collection.name)}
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
        </FilterGroup>

        <FilterSelect
          label="Date Added"
          value={dateFilter}
          onChange={(value) => onDateFilterChange(value as DateFilter)}
          options={[
            ["any", "Any time"],
            ["today", "Today"],
            ["week", "Last 7 days"],
            ["month", "Last 30 days"],
            ["older", "Older"],
          ]}
        />
        <FilterSelect
          label="Source"
          value={sourceFilter}
          onChange={onSourceFilterChange}
          options={[
            ["all", "All sources"],
            ...sourceOptions.map((source) => [source, source] as [string, string]),
          ]}
        />
      </section>
    </aside>
  );
}

interface FilterGroupProps extends PropsWithChildren {
  title: string;
  actionLabel: string;
  onAction: () => void;
}

function FilterGroup({ title, actionLabel, children, onAction }: FilterGroupProps) {
  return (
    <div className="filter-group">
      <div className="filter-group-title">
        <h3>{title}</h3>
        <IconButton label={actionLabel} className="small-icon-button" onClick={onAction}>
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
  options: Array<[string, string]>;
  onChange: (value: string) => void;
}

function FilterSelect({ label, value, options, onChange }: FilterSelectProps) {
  return (
    <label className="filter-select">
      <span>{label}</span>
      <span className="filter-select-control">
        <select value={value} onChange={(event) => onChange(event.target.value)}>
          {options.map(([optionValue, label]) => (
            <option key={optionValue} value={optionValue}>
              {label}
            </option>
          ))}
        </select>
        <ChevronDown size={16} />
      </span>
    </label>
  );
}
