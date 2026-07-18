"use client";
import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { FileSpreadsheet, UploadCloud, Loader2, Receipt, Trash2, Check, Wallet } from 'lucide-react';

export default function ProfessionalBillManager() {
  const [bills, setBills] = useState([]);
  const [isScanning, setIsScanning] = useState(false);
  const [editData, setEditData] = useState(null);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsScanning(true);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      try {
        const response = await fetch('/api/scan-receipt', {
          method: 'POST',
          body: JSON.stringify({ image: reader.result }),
          headers: { 'Content-Type': 'application/json' }
        });
        const data = await response.json();
        
        if (data.success) {
          // --- DATA FLATTENING LOGIC ---
          // This ensures that even if AI sends supplier.name, we get a clean string
          const raw = data.extractedData.receipt_data || data.extractedData;
          const flattened = {
            supplier: typeof raw.supplier === 'object' ? raw.supplier.name : raw.supplier,
            date: raw.date,
            reference_no: raw.reference_no,
            customer: typeof raw.customer === 'object' ? raw.customer.name || "N/A" : raw.customer,
            net_amount: raw.net_amount || raw.sub_total || 0,
            tax_amount: typeof raw.tax_amount === 'object' ? 
                        (Object.values(raw.tax_amount).reduce((a, b) => a + (b.amount || 0), 0)) : raw.tax_amount,
            total_amount: raw.total_amount || 0
          };
          setEditData(flattened);
        }
      } catch (err) {
        alert("Extraction failed.");
      } finally {
        setIsScanning(false);
      }
    };
  };

  const confirmAndAdd = () => {
    setBills([...bills, { ...editData, id: Date.now() }]);
    setEditData(null);
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(bills);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Expense_Summary");
    XLSX.writeFile(workbook, "Company_Bills_Report.xlsx");
  };

  // Calculate Total of all bills
  const grandTotal = bills.reduce((sum, bill) => sum + parseFloat(bill.total_amount || 0), 0);

  return (
    <main className="min-h-screen bg-[#f8fafc] p-6 md:p-12 text-slate-800">
      <div className="max-w-6xl mx-auto">
        
        <header className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
          <div className="flex items-center gap-4">
            <div className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-200">
              <Receipt className="text-white" size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight">Bill Processor</h1>
              <p className="text-slate-400 text-sm font-medium">Scan, Review, and Export to Excel</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-3">
                <Wallet className="text-emerald-500" size={20} />
                <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400">Total Spent</p>
                    <p className="text-xl font-black text-slate-800">${grandTotal.toFixed(2)}</p>
                </div>
            </div>
            {bills.length > 0 && (
              <button onClick={exportToExcel} className="bg-slate-900 text-white px-6 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-blue-600 transition-all shadow-xl">
                <FileSpreadsheet size={20} /> Export Excel
              </button>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT: UPLOAD & FORM */}
          <div className="lg:col-span-4 space-y-6">
            <div className="relative">
              <input type="file" accept="image/*" onChange={handleUpload} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
              <div className={`border-2 border-dashed rounded-[2rem] p-10 text-center bg-white transition-all ${isScanning ? 'border-blue-400 bg-blue-50' : 'border-slate-200 hover:border-blue-500'}`}>
                {isScanning ? <Loader2 size={40} className="text-blue-600 animate-spin mx-auto" /> : <UploadCloud size={40} className="text-slate-300 mx-auto mb-2" />}
                <p className="font-bold text-slate-700">{isScanning ? "Reading Data..." : "Upload Bill Image"}</p>
              </div>
            </div>

            {editData && (
              <div className="bg-white p-6 rounded-[2rem] shadow-xl border border-blue-50 animate-in fade-in zoom-in duration-300">
                <h3 className="text-xs font-black uppercase text-blue-600 mb-6 tracking-widest">Verify Details</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    <Field label="Supplier" value={editData.supplier} onChange={v => setEditData({...editData, supplier: v})} />
                    <Field label="Customer" value={editData.customer} onChange={v => setEditData({...editData, customer: v})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Date" value={editData.date} onChange={v => setEditData({...editData, date: v})} />
                    <Field label="Reference" value={editData.reference_no} onChange={v => setEditData({...editData, reference_no: v})} />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <Field label="Net" value={editData.net_amount} type="number" onChange={v => setEditData({...editData, net_amount: v})} />
                    <Field label="Tax" value={editData.tax_amount} type="number" onChange={v => setEditData({...editData, tax_amount: v})} />
                    <Field label="Total" value={editData.total_amount} type="number" onChange={v => setEditData({...editData, total_amount: v})} highlight />
                  </div>
                  <button onClick={confirmAndAdd} className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 mt-4 shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all">
                    <Check size={20} /> Add to Summary
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: TABLE */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/60 border border-white overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50/50 border-b border-slate-100">
                  <tr className="text-slate-400 text-[10px] uppercase font-bold tracking-[0.2em]">
                    <th className="px-8 py-5">Supplier</th>
                    <th className="px-8 py-5">Reference</th>
                    <th className="px-8 py-5 text-right">Tax</th>
                    <th className="px-8 py-5 text-right">Total</th>
                    <th className="px-8 py-5"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {bills.length === 0 ? (
                    <tr><td colSpan="5" className="py-32 text-center text-slate-300 font-medium italic">No entries yet. Scan your first bill.</td></tr>
                  ) : (
                    bills.map((bill) => (
                      <tr key={bill.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-8 py-5">
                          <p className="font-bold text-slate-800 text-sm uppercase">{bill.supplier}</p>
                          <p className="text-[10px] text-slate-400 font-bold tracking-tight">{bill.date} • {bill.customer}</p>
                        </td>
                        <td className="px-8 py-5 text-xs font-bold text-slate-500">{bill.reference_no}</td>
                        <td className="px-8 py-5 text-right text-sm font-mono text-slate-400">${parseFloat(bill.tax_amount).toFixed(2)}</td>
                        <td className="px-8 py-5 text-right">
                          <span className="text-lg font-black text-blue-600 font-mono">${parseFloat(bill.total_amount).toFixed(2)}</span>
                        </td>
                        <td className="px-8 py-5 text-right">
                          <button onClick={() => setBills(bills.filter(b => b.id !== bill.id))} className="text-slate-200 hover:text-red-500 transition-colors">
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}

// Reusable Field Component for the Review Form
function Field({ label, value, onChange, type="text", highlight=false }) {
  return (
    <div>
      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">{label}</label>
      <input 
        type={type} 
        value={value} 
        onChange={e => onChange(e.target.value)} 
        className={`w-full mt-1 p-2.5 rounded-xl border text-sm transition-all outline-none ${highlight ? 'bg-blue-50 border-blue-200 font-black text-blue-700 focus:ring-2 focus:ring-blue-500' : 'bg-slate-50 border-slate-100 focus:border-blue-400 focus:bg-white'}`} 
      />
    </div>
  );
}