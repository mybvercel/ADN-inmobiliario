/** Isotipo ADN redibujado en SVG. Reemplazar por el archivo vectorial oficial cuando ADN lo envíe. */
export function Logo({
  className = "",
  sub = true,
}: {
  className?: string;
  sub?: boolean;
}) {
  return (
    <span
      className={`inline-flex flex-col items-start leading-none ${className}`}
      aria-label="ADN Inmobiliario"
    >
      <svg viewBox="0 0 116 40" className="h-[1.6em] w-auto" aria-hidden>
        <path d="M0 38 14 2h8l14 36h-8L18 12 8 38Z" fill="currentColor" />
        <path d="M12.5 38 18 24.5 23.5 38Z" fill="var(--color-sky)" />
        <path
          fillRule="evenodd"
          d="M41 2h13a18 18 0 0 1 0 36H41Zm8 8v20h5a10 10 0 0 0 0-20Z"
          fill="currentColor"
        />
        <path
          d="M80 38V2h8l17 23.5V2h8v36h-8L88 14.5V38Z"
          fill="currentColor"
        />
      </svg>
      {sub && (
        <span className="mt-[0.35em] text-[0.42em] font-semibold tracking-[0.32em]">
          INMOBILIARIO
        </span>
      )}
    </span>
  );
}
