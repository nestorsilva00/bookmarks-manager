const previewCopy: Record<string, { title: string; detail: string }> = {
  ux: {
    title: "Designing delightful user experiences",
    detail: "Research notes and interface patterns",
  },
  next: {
    title: "The React Framework for the Web",
    detail: "Build full-stack applications",
  },
  systems: {
    title: "Building consistent products with clarity",
    detail: "Design tokens and components",
  },
  tailwind: {
    title: "Tailwind CSS",
    detail: "Rapidly build modern websites",
  },
  pomodoro: {
    title: "Focus better Achieve more",
    detail: "Structured time for deep work",
  },
  brain: {
    title: "Capture ideas before they drift",
    detail: "A calm space for useful notes",
  },
  color: {
    title: "Color systems that scale",
    detail: "Accessible palettes for product teams",
  },
  gsap: {
    title: "Create stunning web animations",
    detail: "Motion docs and examples",
  },
  flexbox: {
    title: "The definitive guide to flexbox layout",
    detail: "CSS layout reference",
  },
};

interface PreviewArtProps {
  variant: string;
}

export function PreviewArt({ variant }: PreviewArtProps) {
  const copy = previewCopy[variant] ?? previewCopy.ux;

  return (
    <div className={`preview-art preview-art--${variant}`} aria-hidden="true">
      <div className="preview-copy">
        <strong>{copy.title}</strong>
        <span>{copy.detail}</span>
      </div>
      <div className="preview-shapes">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
