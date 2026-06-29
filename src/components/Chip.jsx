const toneClassNames = {
  blue: "chip--blue",
  indigo: "chip--indigo",
  green: "chip--green",
  orange: "chip--orange",
  peach: "chip--peach",
};

export function Chip({ children, tone = "blue" }) {
  return (
    <span className={`chip ${toneClassNames[tone] ?? toneClassNames.blue}`}>
      {children}
    </span>
  );
}
