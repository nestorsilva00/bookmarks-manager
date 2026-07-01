import { Check, ChevronDown } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";

export interface SelectOption {
  label: string;
  value: string;
}

interface SelectMenuProps {
  ariaLabel: string;
  options: SelectOption[];
  value: string;
  variant?: "filter" | "toolbar";
  onChange: (value: string) => void;
}

export function SelectMenu({
  ariaLabel,
  options,
  value,
  variant = "toolbar",
  onChange,
}: SelectMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef(new Map<string, HTMLButtonElement>());
  const listboxId = useId();
  const triggerId = useId();
  const selectedOption = options.find((option) => option.value === value) ?? options[0] ?? null;
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === selectedOption?.value),
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const focusOptionAt = (index: number) => {
    if (options.length === 0) {
      return;
    }

    const boundedIndex = (index + options.length) % options.length;
    const nextOption = options[boundedIndex];

    if (nextOption) {
      optionRefs.current.get(nextOption.value)?.focus();
    }
  };

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return;
    }

    event.preventDefault();
    setIsOpen(true);

    window.requestAnimationFrame(() => {
      focusOptionAt(selectedIndex + (event.key === "ArrowUp" ? -1 : 1));
    });
  };

  const handleOptionKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusOptionAt(index + 1);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      focusOptionAt(index - 1);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      focusOptionAt(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      focusOptionAt(options.length - 1);
      return;
    }

    if (event.key === "Tab") {
      setIsOpen(false);
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
    }
  };

  const setOptionRef = (optionValue: string) => (node: HTMLButtonElement | null) => {
    if (node) {
      optionRefs.current.set(optionValue, node);
      return;
    }

    optionRefs.current.delete(optionValue);
  };

  return (
    <div
      className={[
        "select-menu",
        `select-menu--${variant}`,
        isOpen ? "is-open" : "",
      ].filter(Boolean).join(" ")}
      ref={containerRef}
    >
      <button
        aria-controls={isOpen ? listboxId : undefined}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        className="select-menu-trigger"
        id={triggerId}
        onClick={() => setIsOpen((currentValue) => !currentValue)}
        onKeyDown={handleTriggerKeyDown}
        ref={triggerRef}
        type="button"
      >
        <span className="select-menu-value">{selectedOption?.label ?? ""}</span>
        <ChevronDown className="select-menu-chevron" size={16} />
      </button>

      {isOpen ? (
        <div
          aria-labelledby={triggerId}
          className="select-menu-popover"
          id={listboxId}
          role="listbox"
        >
          {options.map((option, index) => {
            const isSelected = option.value === selectedOption?.value;

            return (
              <button
                aria-selected={isSelected}
                className={`select-menu-option ${isSelected ? "is-selected" : ""}`}
                key={option.value}
                onClick={() => handleSelect(option.value)}
                onKeyDown={(event) => handleOptionKeyDown(event, index)}
                ref={setOptionRef(option.value)}
                role="option"
                type="button"
              >
                <span className="select-menu-option-label">{option.label}</span>
                <Check className="select-menu-check" size={14} />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
