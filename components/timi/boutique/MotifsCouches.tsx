/**
 * Motifs SVG partagés des fines couches d'impression (le motif signature),
 * déclarés une seule fois par page et référencés par ObjetVisuel.
 */
export function MotifsCouches() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute">
      <defs>
        <pattern id="timi-couches" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="2" fill="rgba(0,0,0,0.13)" />
        </pattern>
        <pattern id="timi-couches-m" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="2" fill="rgba(255,255,255,0.07)" />
        </pattern>
      </defs>
    </svg>
  );
}
