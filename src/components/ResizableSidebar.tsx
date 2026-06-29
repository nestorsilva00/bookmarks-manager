import {
  useEffect,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

const defaultSidebarWidth = 286;
const defaultMaxWidthRatio = 0.4;
const defaultResizeStep = 24;

type ResizableSidebarStyle = CSSProperties & {
  "--sidebar-width": string;
};

interface ResizableSidebarProps {
  children: ReactNode;
  initialWidth?: number;
  maxWidthRatio?: number;
  minWidth?: number;
  resizeStep?: number;
}

function getMaxWidth(minWidth: number, maxWidthRatio: number) {
  if (typeof window === "undefined") {
    return minWidth;
  }

  return Math.max(minWidth, Math.floor(window.innerWidth * maxWidthRatio));
}

function clampWidth(width: number, minWidth: number, maxWidthRatio: number) {
  return Math.min(Math.max(width, minWidth), getMaxWidth(minWidth, maxWidthRatio));
}

export function ResizableSidebar({
  children,
  initialWidth = defaultSidebarWidth,
  maxWidthRatio = defaultMaxWidthRatio,
  minWidth = defaultSidebarWidth,
  resizeStep = defaultResizeStep,
}: ResizableSidebarProps) {
  const [width, setWidth] = useState(initialWidth);
  const [isResizing, setIsResizing] = useState(false);

  useEffect(() => {
    const syncWidth = () => {
      setWidth((currentWidth) => clampWidth(currentWidth, minWidth, maxWidthRatio));
    };

    window.addEventListener("resize", syncWidth);

    return () => {
      window.removeEventListener("resize", syncWidth);
    };
  }, [maxWidthRatio, minWidth]);

  useEffect(() => {
    if (!isResizing) {
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      event.preventDefault();
      setWidth(clampWidth(event.clientX, minWidth, maxWidthRatio));
    };
    const stopResizing = () => {
      setIsResizing(false);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", stopResizing);
    window.addEventListener("pointercancel", stopResizing);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopResizing);
      window.removeEventListener("pointercancel", stopResizing);
    };
  }, [isResizing, maxWidthRatio, minWidth]);

  const handleResizeStart = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsResizing(true);
    setWidth(clampWidth(event.clientX, minWidth, maxWidthRatio));
  };

  const handleResizeKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const nextWidths: Partial<Record<string, number>> = {
      ArrowLeft: width - resizeStep,
      ArrowRight: width + resizeStep,
      End: getMaxWidth(minWidth, maxWidthRatio),
      Home: minWidth,
    };
    const nextWidth = nextWidths[event.key];

    if (nextWidth === undefined) {
      return;
    }

    event.preventDefault();
    setWidth(clampWidth(nextWidth, minWidth, maxWidthRatio));
  };

  const sidebarStyle = {
    "--sidebar-width": `${width}px`,
  } as ResizableSidebarStyle;

  return (
    <div
      className={`sidebar-shell${isResizing ? " is-resizing-sidebar" : ""}`}
      style={sidebarStyle}
    >
      {children}

      <div
        aria-label="Resize sidebar"
        aria-orientation="vertical"
        aria-valuemax={Math.round(getMaxWidth(minWidth, maxWidthRatio))}
        aria-valuemin={minWidth}
        aria-valuenow={Math.round(width)}
        className="sidebar-resize-handle"
        role="separator"
        tabIndex={0}
        title="Drag to resize sidebar"
        onKeyDown={handleResizeKeyDown}
        onPointerDown={handleResizeStart}
      />
    </div>
  );
}
