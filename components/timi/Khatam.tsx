/** Étoile à huit branches (khatam) : deux carrés croisés, la topologie du monde TIMI. */
export const KHATAM =
  "M20 2 24.7 8.7 32.7 7.3 31.3 15.3 38 20 31.3 24.7 32.7 32.7 24.7 31.3 20 38 15.3 31.3 7.3 32.7 8.7 24.7 2 20 8.7 15.3 7.3 7.3 15.3 8.7Z";

/** Le même contour pour clip-path (en pourcentages de la boîte). */
export const KHATAM_POLYGONE =
  "polygon(50% 0%, 61.7% 21.7%, 85.4% 14.6%, 78.3% 38.3%, 100% 50%, 78.3% 61.7%, 85.4% 85.4%, 61.7% 78.3%, 50% 100%, 38.3% 78.3%, 14.6% 85.4%, 21.7% 61.7%, 0% 50%, 21.7% 38.3%, 14.6% 14.6%, 38.3% 21.7%)";

export function Khatam({ className, epaisseur = 1.4 }: { className?: string; epaisseur?: number }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={className}>
      <path d={KHATAM} fill="none" stroke="currentColor" strokeWidth={epaisseur} strokeLinejoin="round" />
    </svg>
  );
}
