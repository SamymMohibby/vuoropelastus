import { meta } from "./demoData";
import type { Site } from "./scheduling";

const buildingShapes: Record<number, string> = {
  1: "M12 64V22L40 9l28 13v42z",
  2: "M14 64V16h45v48z",
  3: "M10 64V30l20-13 18 13v34z",
  4: "M14 64V12h49v52z",
  5: "M10 64V27L40 13l30 14v37z",
  6: "M12 64V25h55v39z",
};

export function Building({
  site,
  className = "",
}: {
  site: Site;
  className?: string;
}) {
  const m = meta[site];
  return (
    <svg className={className} viewBox="0 0 80 70" aria-hidden="true">
      <path d="M4 64h72" stroke="#8e9b91" strokeWidth="1.5" />
      <path
        d={buildingShapes[m.building]}
        fill={m.color}
        stroke="#415a56"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d={
          m.building === 3
            ? "M48 64V38h18v26"
            : "M20 31h8v8h-8zm16 0h8v8h-8zm16 0h8v8h-8zM20 47h8v8h-8zm32 0h8v8h-8z"
        }
        fill="#f8f6e8"
        stroke="#60766f"
        strokeWidth="1"
      />
      <path d="M35 64V49h10v15" fill="#697e74" />
      <path d="M3 64h9M68 64h8" stroke="#64846d" strokeWidth="3" />
    </svg>
  );
}
