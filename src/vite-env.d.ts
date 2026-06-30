/// <reference types="vite/client" />

declare module "react-icons-picker" {
  import type { ComponentType, CSSProperties, ReactNode } from "react";

  export interface IconPickerProps {
    value: string;
    onChange: (value: string) => void;
    modalEmptyContent?: ReactNode;
    searchInputPlaceholder?: string;
    pickButtonStyle?: CSSProperties;
    pickButtonFocusStyle?: CSSProperties;
    modalFadeStyle?: CSSProperties;
    modalWrapperStyle?: CSSProperties;
    searchBarStyle?: CSSProperties;
    searchInputStyle?: CSSProperties;
    searchInputFocusStyle?: CSSProperties;
    modalContentWrapperStyle?: CSSProperties;
    modalIconsWrapperStyle?: CSSProperties;
    modalIconsStyle?: CSSProperties;
    modalIconNameStyle?: CSSProperties;
    modalIconsHoverStyle?: CSSProperties;
    modalEmptyWrapperStyle?: CSSProperties;
  }

  export interface IconPickerItemProps {
    value: string;
    size?: number;
    color?: string;
  }

  const IconPicker: ComponentType<IconPickerProps>;
  export const IconPickerItem: ComponentType<IconPickerItemProps>;
  export default IconPicker;
}
