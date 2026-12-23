/** The Streaming Tools mark: three bars, one per tool. app/icon.svg is the same drawing. */
export default function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#ff5a6a" />
      <path d="M9 17.5v5M16 9.5v13M23 13.5v9" stroke="#1a0508" strokeWidth="4.4" strokeLinecap="round" />
    </svg>
  );
}
