"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  PlusCircle, 
  Receipt, 
  LogOut, 
  Users, 
  FileText, 
  Settings2 
} from 'lucide-react';
import { signOut } from 'next-auth/react';

export default function Sidebar() {
  const pathname = usePathname();

  // Define your menu sections
  const mainItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/dashboard' },
    { name: 'Upload Bill', icon: <PlusCircle size={20} />, path: '/upload' },
  ];

  const toolItems = [
    { name: 'Statement Studio', icon: <FileText size={20} />, path: '/tools/statement-converter' },
  ];

  const adminItems = [
    { name: 'User Access', icon: <Users size={20} />, path: '/users' },
  ];

  return (
    <div className="w-72 bg-white h-screen border-r border-slate-200 flex flex-col fixed left-0 top-0 z-50">
      {/* LOGO */}
      <div className="p-8 flex items-center gap-3">
        <div className="bg-indigo-600 p-2.5 rounded-xl shadow-lg shadow-indigo-200">
          <Receipt size={24} className="text-white" />
        </div>
        <span className="text-2xl font-[800] font-jakarta text-slate-800 tracking-tighter">BillFlow</span>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 px-4 space-y-8 mt-4 overflow-y-auto">
        
        {/* MAIN SECTION */}
        <div>
          <p className="px-5 mb-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Main Menu</p>
          <div className="space-y-1.5">
            {mainItems.map((item) => (
              <SidebarLink key={item.path} item={item} active={pathname === item.path} />
            ))}
          </div>
        </div>

        {/* TOOLS SECTION */}
        <div>
          <p className="px-5 mb-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Utilities</p>
          <div className="space-y-1.5">
            {toolItems.map((item) => (
              <SidebarLink key={item.path} item={item} active={pathname === item.path} />
            ))}
          </div>
        </div>

        {/* ADMIN SECTION */}
        <div>
          <p className="px-5 mb-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Administration</p>
          <div className="space-y-1.5">
            {adminItems.map((item) => (
              <SidebarLink key={item.path} item={item} active={pathname === item.path} />
            ))}
          </div>
        </div>
      </nav>

      {/* FOOTER / LOGOUT */}
      <div className="p-6 border-t border-slate-50">
        <button 
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="flex items-center gap-3 text-slate-400 hover:text-red-500 transition-all w-full px-5 py-3.5 font-[600] text-sm tracking-tight hover:bg-red-50 rounded-2xl"
        >
          <LogOut size={20} /> Logout
        </button>
      </div>
    </div>
  );
}

// Reusable Link Component for better code quality
function SidebarLink({ item, active }) {
  return (
    <Link
      href={item.path}
      className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl transition-all font-jakarta font-[600] text-sm ${
        active 
        ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' 
        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
      }`}
    >
      <span className={active ? 'text-white' : 'text-slate-400 group-hover:text-indigo-600'}>
        {item.icon}
      </span>
      {item.name}
    </Link>
  );
}