import { NavBar } from "@/components/ui/NavBar";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <NavBar />
      {/* pb: espaço da barra de abas fixa no celular */}
      <main className="mx-auto w-full min-w-0 max-w-[1120px] px-5 py-10 pb-[calc(6rem+env(safe-area-inset-bottom))] md:px-8 md:py-16">
        {children}
      </main>
    </>
  );
}
