import type { PropsWithChildren } from "react";
import type { TagTone } from "../bookmarks/types.js";

const toneClassNames = {
  blue: "chip--blue",
  indigo: "chip--indigo",
  green: "chip--green",
  orange: "chip--orange",
  peach: "chip--peach",
} satisfies Record<TagTone, string>;

interface ChipProps extends PropsWithChildren {
  tone?: TagTone;
}

export function Chip({ children, tone = "blue" }: ChipProps) {
  return (
    <span className={`chip ${toneClassNames[tone] ?? toneClassNames.blue}`}>
      {children}
    </span>
  );
}
