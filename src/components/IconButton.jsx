export function IconButton({
  label,
  children,
  className = "",
  isActive = false,
  ...buttonProps
}) {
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
