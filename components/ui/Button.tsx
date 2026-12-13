import type { ButtonHTMLAttributes } from "react";

const variants = {
  primary: "border-ink border-b-muted bg-ink text-paper",
  gold: "border-gold border-b-gold-ink bg-gold text-on-gold",
  ghost: "border-line border-b-muted bg-transparent text-ink",
} as const;

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }) {
  return (
    <button
      {...props}
      className={`min-h-11 cursor-pointer rounded-md border-x border-t border-b-4 px-5 text-body font-medium motion-safe:transition motion-safe:duration-150 hover:brightness-110 active:translate-y-0.5 active:border-b-2 active:brightness-90 disabled:translate-y-0 disabled:cursor-not-allowed disabled:border-b-4 disabled:opacity-40 disabled:brightness-100 ${variants[variant]} ${className}`}
    />
  );
}
