"use client";
import { useEffect, useState } from 'react';
import { UserPlus, Shield, Key, Trash2, Check, X, Users } from 'lucide-react';
import AnimatedModal from '@/components/AnimatedModal';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [modal, setModal] = useState({ open: false, type: 'add', user: null });
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const fetchUsers = () => fetch('/api/users').then(res => res.json()).then(setUsers);
  useEffect(() => { fetchUsers(); }, []);

  const handleAction = async () => {
    const endpoint = modal.type === 'add' ? '/api/users' : `/api/users/${modal.user.id}`;
    const method = modal.type === 'add' ? 'POST' : 'PATCH';
    
    const res = await fetch(endpoint, {
      method,
      body: JSON.stringify(form),
      headers: { 'Content-Type': 'application/json' }
    });
    
    if (res.ok) {
        setModal({ open: false });
        setForm({ name: '', email: '', password: '' });
        fetchUsers();
    }
  };

  return (
    <div className="p-10 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-[800] font-jakarta text-slate-900 tracking-tighter">
            Team Access
          </h1>

          <p className="text-slate-400 font-bold text-[11px] tracking-[0.2em] mt-2 flex items-center gap-2 uppercase">
            <Users size={13} className="text-indigo-500" />
            Total Members: {users.length}
          </p>
        </div>

        <button
          onClick={() => setModal({ open: true, type: 'add' })}
          className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-2 shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
        >
          <UserPlus size={20} />
          Add Member
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b font-black text-[10px] uppercase text-slate-400 tracking-widest">
            <tr><th className="px-8 py-6">User Name</th><th className="px-8 py-6">Email Address</th><th className="px-8 py-6">Role</th><th className="px-8 py-6"></th></tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-indigo-50/20 transition-all">
                <td className="px-8 py-5 font-bold text-slate-800">{u.name}</td>
                <td className="px-8 py-5 font-medium text-slate-400">{u.email}</td>
                <td className="px-8 py-5 text-[10px] font-black uppercase text-indigo-500 tracking-widest"><Shield size={14} className="inline mr-1"/> {u.role}</td>
                <td className="px-8 py-5 text-right flex justify-end gap-3">
                  <button onClick={() => setModal({ open: true, type: 'password', user: u })} className="p-2 border rounded-lg hover:bg-white text-slate-400 hover:text-indigo-600"><Key size={18}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatedModal isOpen={modal.open} onClose={() => setModal({ open: false })}>
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900">{modal.type === 'add' ? 'New User' : 'Reset Password'}</h2>
            {modal.type === 'add' && (
              <>
                <input placeholder="Full Name" onChange={e => setForm({...form, name: e.target.value})} className="w-full p-4 bg-slate-50 border rounded-2xl outline-none font-bold" />
                <input placeholder="Email" onChange={e => setForm({...form, email: e.target.value})} className="w-full p-4 bg-slate-50 border rounded-2xl outline-none font-bold" />
              </>
            )}
            <input placeholder="Secure Password" type="password" onChange={e => setForm({...form, password: e.target.value})} className="w-full p-4 bg-slate-50 border rounded-2xl outline-none font-bold" />
            <button onClick={handleAction} className="w-full bg-indigo-600 text-white py-5 rounded-[2rem] font-black text-lg shadow-xl shadow-indigo-100 uppercase tracking-widest">
                Save Changes
            </button>
          </div>
      </AnimatedModal>
    </div>
  );
}