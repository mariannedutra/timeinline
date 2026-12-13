import type { Metadata } from "next";
import { Epilogue, JetBrains_Mono, Sedgwick_Ave_Display } from "next/font/google";
import "./globals.css";

const sans = Epilogue({ variable: "--font-epilogue", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

// Só para os balões do rei e as frases-assinatura (docs/design-system.md).
const comic = Sedgwick_Ave_Display({ variable: "--font-sedgwick", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")),
  title: "Timeinline — Get paid like a king.",
  description: "Crypto escrow for freelancers. Paid in USDC, guarded by the Rat King.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the landing intro script sets html[data-intro] before hydration
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable} ${comic.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
