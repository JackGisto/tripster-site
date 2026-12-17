import { Defs, PersonAli, PersonJ, Truck } from "./art";

/**
 * I disegni "sorgente", invisibili. shapes.ts li clona, sistema le pose e i
 * pezzi del camion, li rasterizza e ne estrae i punti.
 */
export function Sources() {
  return (
    <svg
      className="sources"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1600 900"
      width={1600}
      height={900}
      aria-hidden="true"
    >
      <Defs />
      <g data-src="truck">
        <Truck />
      </g>
      <g data-src="j">
        <PersonJ />
      </g>
      <g data-src="ali">
        <PersonAli />
      </g>
    </svg>
  );
}
