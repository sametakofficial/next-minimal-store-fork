// Evsev "e" mark (from evsevloo.svg); inherits the text colour.
export function Logo({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 254 254" fill="none" aria-hidden="true">
      <path
        d="M127 0C197.14 0 254 56.8598 254 127C254 132.765 253.613 138.439 252.869 144H74.5L200.193 97.2188C188.435 68.3499 160.094 48 127 48C83.3695 48 48 83.3695 48 127C48 170.63 83.3695 206 127 206C155.618 206 180.68 190.783 194.54 168H247.234C230.182 218.021 182.793 254 127 254C56.8598 254 0 197.14 0 127C0 56.8598 56.8598 0 127 0Z"
        fill="currentColor"
      />
    </svg>
  );
}
