import type { ButtonHTMLAttributes } from "react";

const variants = {
  primary: "bg-ink text-paper",
  gold: "bg-gold text-on-gold",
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
      className={`min-h-11 cursor-pointer rounded-md px-5 text-body font-medium transition duration-150 hover:-translate-y-px hover:brightness-110 active:translate-y-0 active:brightness-90 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:brightness-100 ${variants[variant]} ${className}`}
    />
  );
}
