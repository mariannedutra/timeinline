import { ClientGrid } from "@/components/ui/ClientGrid";
import { ProposeSheet } from "@/components/ui/ProposeSheet";

export const metadata = { title: "Clients — Timeinline" };

export default function ClientsPage() {
  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h1 className="text-title font-medium tracking-[-0.045em]">Your clients</h1>
        <div className="self-start md:self-auto">
          <ProposeSheet />
        </div>
      </div>
      <p className="mb-6 mt-2 text-label text-muted">Sample data until saved proposals ship.</p>
      <ClientGrid />
    </>
  );
}
