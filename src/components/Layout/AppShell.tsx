import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { useTheme } from "@/hooks/useTheme";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  useTheme();

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden pl-16">
        <Header />
        <main className="flex-1 overflow-y-auto bg-white dark:bg-gray-950 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
