import type { SVGProps } from "react";
import { icons } from "./icons";

export type IconName = "check" | "key" | "scissors" | "close" | "download" | "home" | "clients" | "jobs" | "wallet";
const map = { check: "check-line", key: "key-2-line", scissors: "scissors-2-line", close: "close-line", download: "download-2-line", home: "home-4-line", clients: "group-line", jobs: "film-line", wallet: "wallet-3-line" } as const;

// MingCute (Apache-2.0). Só os ícones usados vão para o bundle; ver scripts/build-icons.mts.
export function Icon({ name, className = "size-5", ...rest }: { name: IconName; className?: string } & SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className} {...rest} dangerouslySetInnerHTML={{ __html: icons[map[name]] }} />;
}
