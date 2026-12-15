import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { ToastContainer } from '@/components/common/ToastContainer';
import { NewPrototypeModal } from '@/components/common/NewPrototypeModal';

export function AppShell() {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0b0d10] text-slate-100">
      <Sidebar />
      <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <Outlet />
      </main>
      <NewPrototypeModal />
      <ToastContainer />
    </div>
  );
}
