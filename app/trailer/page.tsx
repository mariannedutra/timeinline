import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trailer } from "./Trailer";

export const metadata: Metadata = { title: "Trailer", robots: { index: false, follow: false } };

// Capture-only page for the LT-48 trailer: never served in production.
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Trailer />;
}
