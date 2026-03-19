import { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { BottomNav } from "./BottomNav";

interface MainLayoutProps {
  children: ReactNode;
  hideNavs?: boolean;
}

export function MainLayout({ children, hideNavs = false }: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      {!hideNavs && <Navbar />}
      <main className="flex-1 w-full max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 pb-20 md:pb-8 pt-4 md:pt-8 page-enter">
        {children}
      </main>
      {!hideNavs && <BottomNav />}
    </div>
  );
}
