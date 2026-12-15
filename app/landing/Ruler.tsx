// Editor ruler: a tall tick every 50px, short ones every 10px. Decorative.
export function Ruler({ id, className = "" }: { id: string; className?: string }) {
  return (
    <svg aria-hidden className={`w-full ${className}`} height="10">
      <defs>
        <pattern id={id} width="50" height="10" patternUnits="userSpaceOnUse">
          <path d="M0.5 0V10M10.5 0V4M20.5 0V4M30.5 0V4M40.5 0V4" className="stroke-muted" fill="none" />
        </pattern>
      </defs>
      <rect width="100%" height="10" fill={`url(#${id})`} />
    </svg>
  );
}
