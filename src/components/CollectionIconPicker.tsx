import { useEffect } from "react";
import IconPicker from "react-icons-picker";

interface CollectionIconPickerProps {
  color: string;
  value: string;
  onChange: (value: string) => void;
}

const pickerButtonStyle = {
  alignItems: "center",
  background: "var(--surface-muted)",
  border: "1px solid var(--line-strong)",
  borderRadius: "10px",
  color: "var(--text-strong)",
  display: "inline-grid",
  height: "52px",
  justifyItems: "center",
  padding: "0",
  transition: "border-color 160ms ease, box-shadow 160ms ease, background 160ms ease",
  width: "52px",
} as const;

const pickerButtonFocusStyle = {
  borderColor: "color-mix(in srgb, var(--blue) 58%, transparent)",
  boxShadow: "0 0 0 4px var(--blue-ring)",
} as const;

const pickerModalFadeStyle = {
  alignItems: "center",
  background: "rgba(14, 18, 29, 0.46)",
  bottom: 0,
  display: "flex",
  justifyContent: "center",
  left: 0,
  position: "fixed",
  right: 0,
  top: 0,
  zIndex: "40",
} as const;

const pickerModalWrapperStyle = {
  background: "var(--panel)",
  border: "1px solid var(--line-strong)",
  borderRadius: "16px",
  boxShadow: "var(--dialog-shadow)",
  color: "var(--text-strong)",
  fontFamily: "inherit",
  height: "min(680px, calc(100vh - 40px))",
  width: "min(940px, calc(100vw - 32px))",
} as const;

const pickerSearchBarStyle = {
  alignItems: "center",
  borderBottom: "1px solid var(--line)",
  color: "var(--text-soft)",
  display: "flex",
  fontSize: "22px",
  gap: "12px",
  padding: "20px 22px",
} as const;

const pickerSearchInputStyle = {
  background: "var(--surface-muted)",
  border: "1px solid var(--line-strong)",
  borderRadius: "10px",
  color: "var(--text-strong)",
  margin: "0",
  outline: "none",
  padding: "0 14px",
  transition: "border-color 160ms ease, box-shadow 160ms ease",
  width: "100%",
} as const;

const pickerSearchInputFocusStyle = {
  borderColor: "color-mix(in srgb, var(--blue) 58%, transparent)",
  boxShadow: "0 0 0 4px var(--blue-ring)",
} as const;

const pickerModalContentWrapperStyle = {
  padding: "22px",
} as const;

const pickerModalIconsWrapperStyle = {
  background: "var(--surface-subtle)",
  borderRadius: "12px",
  display: "flex",
  flexWrap: "wrap",
  gap: "10px",
  maxHeight: "100%",
  overflowY: "auto",
  padding: "14px",
} as const;

const pickerModalIconsStyle = {
  alignItems: "center",
  background: "var(--panel)",
  border: "1px solid var(--line)",
  borderRadius: "10px",
  boxSizing: "border-box",
  color: "var(--text-strong)",
  cursor: "pointer",
  display: "flex",
  flexDirection: "column",
  fontSize: "18px",
  height: "72px",
  justifyContent: "center",
  padding: "8px",
  transition: "background 160ms ease, border-color 160ms ease, color 160ms ease",
  width: "96px",
} as const;

const pickerModalIconNameStyle = {
  fontSize: "10px",
  marginTop: "8px",
  opacity: "0.78",
  overflow: "hidden",
  textAlign: "center",
  textOverflow: "ellipsis",
  width: "100%",
} as const;

const pickerModalIconsHoverStyle = {
  background: "var(--blue-soft)",
  borderColor: "color-mix(in srgb, var(--blue) 22%, var(--line))",
  color: "var(--blue)",
} as const;

const pickerModalEmptyWrapperStyle = {
  alignItems: "center",
  color: "var(--text-soft)",
  display: "flex",
  flexDirection: "column",
  height: "100%",
  justifyContent: "center",
  textAlign: "center",
} as const;

export function CollectionIconPicker({
  color,
  value,
  onChange,
}: CollectionIconPickerProps) {
  useEffect(() => {
    const searchTerm = value.split(/(?=[A-Z])/)[0] || "Fa";
    const valueSetter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    let searchQueued = false;

    const seedPickerResults = () => {
      const searchInput = document.querySelector<HTMLInputElement>(".modalFade .searchInput");
      const searchButton = document.querySelector<SVGElement>(".modalFade .searchBar svg");

      if (!searchInput || !searchButton || searchInput.value || searchQueued) {
        return;
      }

      searchQueued = true;

      if (valueSetter) {
        valueSetter.call(searchInput, searchTerm);
      } else {
        searchInput.value = searchTerm;
      }

      searchInput.dispatchEvent(new Event("input", { bubbles: true }));

      window.setTimeout(() => {
        searchButton.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      }, 0);
    };

    const observer = new MutationObserver(() => {
      seedPickerResults();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      searchQueued = true;
      observer.disconnect();
    };
  }, [value]);

  return (
    <IconPicker
      value={value}
      onChange={onChange}
      modalEmptyContent={
        <div className="collection-picker-empty">
          <strong>No icons match yet</strong>
          <span>Try another prefix or search by name.</span>
        </div>
      }
      searchInputPlaceholder='Search icons and press "Enter"'
      pickButtonStyle={{
        ...pickerButtonStyle,
        color,
      }}
      pickButtonFocusStyle={pickerButtonFocusStyle}
      modalFadeStyle={pickerModalFadeStyle}
      modalWrapperStyle={pickerModalWrapperStyle}
      searchBarStyle={pickerSearchBarStyle}
      searchInputStyle={pickerSearchInputStyle}
      searchInputFocusStyle={pickerSearchInputFocusStyle}
      modalContentWrapperStyle={pickerModalContentWrapperStyle}
      modalIconsWrapperStyle={pickerModalIconsWrapperStyle}
      modalIconsStyle={pickerModalIconsStyle}
      modalIconNameStyle={pickerModalIconNameStyle}
      modalIconsHoverStyle={pickerModalIconsHoverStyle}
      modalEmptyWrapperStyle={pickerModalEmptyWrapperStyle}
    />
  );
}
