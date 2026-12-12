import type { ButtonHTMLAttributes } from "react";

const variants = {
  primary: "bg-ink text-paper",
  signal: "bg-signal text-on-signal",
  ghost: "border border-line bg-transparent text-ink",
} as const;

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }) {
  return (
    <button
      {...props}
      className={`min-h-11 cursor-pointer rounded-md px-5 text-body font-medium transition-opacity duration-150 hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40 ${variants[variant]} ${className}`}
    />
  );
}
