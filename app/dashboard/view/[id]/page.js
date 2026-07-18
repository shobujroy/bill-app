"use client";
import { useEffect, useState, use } from 'react';
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function ViewInvoice({ params }) {
  const { id } = use(params);
  const [inv, setInv] = useState(null);

  useEffect(() => {
    fetch(`/api/invoices/${id}`).then(res => res.json()).then(data => setInv(data));
  }, [id]);

  if (!inv) return <div className="p-20 text-center animate-pulse font-bold text-slate-300">Opening Vault...</div>;

  return (
    <div className="flex h-screen bg-[#FDFDFF]">
      {/* IMAGE PREVIEW */}
      <div className="w-1/2 p-10 flex flex-col">
        <Link href="/dashboard" className="flex items-center gap-2 text-slate-400 mb-6 hover:text-indigo-600 font-bold text-sm transition-colors">
            <ArrowLeft size={18} /> Back to Dashboard
        </Link>
  <div className="flex-1 bg-white rounded-[2.5rem] shadow-2xl shadow-indigo-100/50 border border-slate-100 p-6 flex items-center justify-center overflow-hidden">
    {inv.image_path.toLowerCase().endsWith('.pdf') ? (
        /* IF PDF: Use Iframe */
        <iframe 
            src={inv.image_path} 
            className="w-full h-full rounded-xl border-none"
            title="Invoice PDF"
        />
    ) : (
        /* IF IMAGE: Use Img */
        <img 
            src={inv.image_path} 
            className="max-h-full rounded-xl object-contain hover:scale-110 transition-transform cursor-zoom-in" 
            alt="Bill Copy" 
        />
    )}
</div>
      </div>

      {/* DATA ANALYSIS */}
      <div className="w-1/2 p-10 overflow-y-auto">
        <div className="bg-white h-full rounded-[3rem] shadow-sm border border-slate-100 p-12 space-y-10">
            <div>
                <div className="flex items-center gap-2 text-indigo-600 font-bold text-[10px] uppercase tracking-widest mb-2">
                    <ShieldCheck size={14} /> Verified Document
                </div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-none">{inv.supplier}</h1>
            </div>

            <div className="grid grid-cols-2 gap-x-12 gap-y-10 border-t pt-10 border-slate-50">
                <DataField label="Invoice Date" value={inv.bill_date} />
                <DataField label="Reference Number" value={inv.reference_no} />
                <DataField label="Customer" value={inv.customer} />
                <DataField label="Net Subtotal" value={`$${inv.net_amount}`} />
            </div>

            <div className="mt-12 p-10 bg-indigo-600 rounded-[2.5rem] text-white shadow-2xl shadow-indigo-200">
                <p className="text-[10px] font-black uppercase opacity-60 tracking-widest">Total Payable Amount</p>
                <p className="text-6xl font-black mt-2 font-mono">${inv.total_amount}</p>
            </div>

        </div>
      </div>
    </div>
  );
}

function DataField({ label, value }) {
    return (
        <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">{label}</p>
            <p className="text-xl text-slate-800">{value || 'Not Detected'}</p>
        </div>
    );
}