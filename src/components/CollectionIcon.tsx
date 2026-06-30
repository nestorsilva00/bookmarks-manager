import { IconPickerItem } from "react-icons-picker";
import { defaultCollectionIcon } from "../bookmarks/bookmarkMetadata.js";

interface CollectionIconProps {
  color?: string;
  icon?: string;
  size?: number;
}

export function CollectionIcon({
  color = "currentColor",
  icon = defaultCollectionIcon,
  size = 16,
}: CollectionIconProps) {
  return <IconPickerItem color={color} size={size} value={icon} />;
}
