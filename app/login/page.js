"use client";
import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Lock, Mail, Receipt, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await signIn('credentials', { ...form, redirect: false });
    if (res.ok) router.push('/dashboard');
    else alert("Invalid Credentials");
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
      <div className="bg-white w-full max-w-md rounded-[3rem] shadow-2xl shadow-indigo-100 p-12 border border-slate-100">
        <div className="text-center mb-10">
          <div className="bg-indigo-600 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-200">
            <Receipt className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">BillFlow</h1>
          <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-2">Enterprise Access Only</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-4 text-slate-300" size={18} />
              <input type="email" required onChange={e => setForm({...form, email: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-4 pl-12 rounded-2xl outline-none focus:border-indigo-500 transition-all font-bold text-slate-700" placeholder="admin@billflow.com" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Secure Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-4 text-slate-300" size={18} />
              <input type="password" required onChange={e => setForm({...form, password: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-4 pl-12 rounded-2xl outline-none focus:border-indigo-500 transition-all font-bold text-slate-700" placeholder="••••••••" />
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-5 rounded-[2rem] font-black text-xl shadow-xl shadow-indigo-200 transition-all active:scale-95 flex items-center justify-center gap-3">
            {loading ? <Loader2 className="animate-spin" /> : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}