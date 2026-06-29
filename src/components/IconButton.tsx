import type { ButtonHTMLAttributes, PropsWithChildren } from "react";

interface IconButtonProps
  extends PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement>> {
  label: string;
  isActive?: boolean;
}

export function IconButton({
  label,
  children,
  className = "",
  isActive = false,
  ...buttonProps
}: IconButtonProps) {
  return (
    <button
      className={`icon-button ${isActive ? "is-active" : ""} ${className}`}
      type="button"
      aria-label={label}
      title={label}
      {...buttonProps}
    >
      {children}
    </button>
  );
}
