// Same card for X (summary_large_image). Config exports must be literal, so they are repeated.
import { homeJobs } from "@/lib/home.example";
import Image from "./opengraph-image";

export const generateStaticParams = () => homeJobs.map((j) => ({ id: j.id }));

export const alt = "Timeinline receipt: paid in full, on-chain";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default Image;
