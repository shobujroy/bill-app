"use client";
import { useEffect } from 'react';
import { signOut } from 'next-auth/react';
import { Loader2, ShieldOff } from 'lucide-react';

export default function LogoutPage() {
  useEffect(() => {
    // Automatically trigger signout when the page loads
    // callbackUrl ensures they end up back at the login page
    setTimeout(() => {
        signOut({ callbackUrl: '/login' });
    }, 1500); // 1.5 second delay to show the nice UI
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
      <div className="text-center space-y-6">
        <div className="bg-white w-24 h-24 rounded-full flex items-center justify-center mx-auto shadow-xl border border-slate-100">
          <ShieldOff size={40} className="text-slate-300 animate-pulse" />
        </div>
        <div>
            <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Closing Session</h1>
            <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-1">Clearing secure cache...</p>
        </div>
        <div className="flex justify-center">
            <Loader2 className="animate-spin text-indigo-600" size={24} />
        </div>
      </div>
    </div>
  );
}