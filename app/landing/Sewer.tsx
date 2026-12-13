import Image from "next/image";
import sewer from "@/public/landing/sewer.webp";

// Esgoto atrás do fechamento: foto real de um túnel de tijolo (St. Louis, 1880–1900, domínio público,
// Missouri History Museum via Wikimedia Commons). Decoração pura: um véu na cor do fundo deixa o texto em AA.
export function Sewer() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <Image
        src={sewer}
        alt=""
        fill
        sizes="100vw"
        placeholder="blur"
        className="object-cover opacity-60 [@media(prefers-color-scheme:light)]:opacity-45"
      />
      {/* véu: forte à esquerda (texto), aberto à direita (o fundo do túnel); no celular cobre tudo por igual */}
      <div className="absolute inset-0 bg-paper/50 md:bg-transparent md:bg-linear-to-r md:from-paper md:via-paper/55 md:to-transparent" />
      <div className="absolute inset-0 [background:linear-gradient(var(--paper),transparent_18%,transparent_82%,var(--paper))]" />
    </div>
  );
}
