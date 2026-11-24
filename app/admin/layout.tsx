import type { ReactNode } from 'react';
import Sidebar from './sidebar';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f5efe6] text-[#2a1a12] md:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1 p-4 md:p-10 print:p-0">{children}</main>
    </div>
  );
}
