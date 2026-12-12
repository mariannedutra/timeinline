import type { ReactNode } from "react";

// Decorative app window, static. Taller on desktop so the pinned chapter has no dead space.
export function AppWindow({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div data-window aria-hidden className={`relative flex flex-col overflow-hidden rounded-lg border border-line bg-surface md:min-h-[60vh] ${className}`}>
      <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-clip-rose" />
          <span className="size-2.5 rounded-full bg-clip-mango" />
          <span className="size-2.5 rounded-full bg-clip-teal" />
        </span>
        <span className="font-mono text-label uppercase text-muted">{title}</span>
      </div>
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
