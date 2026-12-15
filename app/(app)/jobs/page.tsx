import { Timeline } from "../home/Timeline";

export const metadata = { title: "Jobs — Timeinline" };

export default function JobsPage() {
  return (
    <>
      <h1 className="mb-6 text-title font-medium tracking-[-0.045em]">Jobs</h1>
      <Timeline />
      <p className="mt-6 text-label text-muted">Sample data until saved proposals ship.</p>
    </>
  );
}
