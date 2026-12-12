import type { Metadata } from "next";
import { Epilogue, JetBrains_Mono, Luckiest_Guy } from "next/font/google";
import "./globals.css";

const sans = Epilogue({ variable: "--font-epilogue", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

// Só para os balões do rei e as frases-assinatura (docs/design-system.md).
const comic = Luckiest_Guy({ variable: "--font-luckiest", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "Timeinline — Get paid like a king.",
  description: "Crypto escrow for freelancers. Paid in USDC, guarded by the Rat King.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${comic.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
