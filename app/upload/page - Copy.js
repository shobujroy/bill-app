"use client";
import { useState } from 'react';
import { UploadCloud, Loader2, Check, ArrowRight, Receipt, X, ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [editData, setEditData] = useState(null); // Data for the side-by-side review
  const router = useRouter();

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected)); // Local preview
    }
  };

  const handleStartScan = async () => {
    setIsScanning(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/scan', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.success) {
        // Show side-by-side view with AI data and the server image path
        setEditData({ ...data.extractedData, image_path: data.imagePath });
      }
    } catch (err) {
      alert("Scan failed.");
    } finally {
      setIsScanning(false);
    }
  };

  const saveToDatabase = async () => {
    try {
      const res = await fetch('/api/save', {
        method: 'POST',
        body: JSON.stringify(editData),
        headers: { 'Content-Type': 'application/json' }
      });
      if (await res.json()) router.push('/dashboard');
    } catch (err) {
      alert("Error saving record.");
    }
  };

  // UI 1: INITIAL UPLOAD VIEW
  if (!editData) {
    return (
      <div className="p-10 max-w-4xl mx-auto min-h-screen flex flex-col justify-center">
        <div className="text-center mb-10">
          <div className="bg-indigo-600 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-200">
            <Receipt className="text-white" size={32} />
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Process New Bill</h1>
          <p className="text-slate-500 mt-2 font-medium">Upload your receipt for AI-powered data extraction.</p>
        </div>

        <div className="bg-white rounded-[3rem] shadow-2xl shadow-indigo-100/50 border border-slate-100 p-12 text-center">
          <input type="file" onChange={handleFileChange} className="hidden" id="bill-input" />
          
          {!file ? (
            <label htmlFor="bill-input" className="cursor-pointer group">
              <div className="border-4 border-dashed border-slate-100 group-hover:border-indigo-400 rounded-[2.5rem] p-20 transition-all">
                <UploadCloud size={64} className="mx-auto text-slate-200 group-hover:text-indigo-500 mb-4 transition-colors" />
                <p className="text-xl font-bold text-slate-400 group-hover:text-slate-700">Drop invoice here or click to browse</p>
              </div>
            </label>
          ) : (
            <div className="space-y-6">
              <div className="relative inline-block">
                <img src={preview} className="h-64 rounded-2xl mx-auto shadow-lg border" alt="preview" />
                <button onClick={() => setFile(null)} className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-1 shadow-lg">
                  <X size={18} />
                </button>
              </div>
              <p className="text-lg font-bold text-slate-700">{file.name}</p>
              <button 
                onClick={handleStartScan}
                disabled={isScanning}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-5 rounded-2xl font-black text-lg transition-all flex items-center justify-center gap-3 shadow-xl shadow-indigo-200"
              >
                {isScanning ? (
                  <><Loader2 className="animate-spin" /> AI is Reading Document...</>
                ) : (
                  <><ArrowRight /> Start AI Analysis</>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // UI 2: SIDE-BY-SIDE REVIEW VIEW
  return (
    <div className="flex h-screen bg-[#FDFDFF] animate-in fade-in duration-700">
      {/* LEFT: THE ORIGINAL IMAGE */}
      <div className="w-1/2 p-10 flex flex-col">
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">Source Document</h2>
            <button onClick={() => setEditData(null)} className="text-xs font-bold text-red-500">Cancel & Restart</button>
        </div>
        <div className="flex-1 bg-white rounded-[3rem] shadow-2xl border border-slate-100 p-8 flex items-center justify-center overflow-hidden">
            <img src={editData.image_path} className="max-h-full rounded-xl object-contain shadow-sm" alt="bill" />
        </div>
      </div>

      {/* RIGHT: EDITABLE FORM */}
      <div className="w-1/2 p-10 overflow-y-auto">
        <div className="bg-white min-h-full rounded-[3rem] shadow-sm border border-slate-100 p-12 flex flex-col">
            <div className="mb-10">
                <span className="flex items-center gap-2 text-indigo-600 font-bold text-[10px] uppercase tracking-widest mb-2">
                    <ShieldCheck size={14} /> Intelligence Review
                </span>
                <h1 className="text-4xl font-black text-slate-900 leading-tight">Verify Data</h1>
                <p className="text-slate-400 text-sm font-medium">Edit any field if the AI made a mistake.</p>
            </div>

            <div className="space-y-6 flex-1">
                <div className="grid grid-cols-1 gap-6">
                    <EditField label="Supplier Name" value={editData.supplier} onChange={v => setEditData({...editData, supplier: v})} />
                    <EditField label="Customer Name" value={editData.customer} onChange={v => setEditData({...editData, customer: v})} />
                </div>
                <div className="grid grid-cols-2 gap-6">
                    <EditField label="Bill Date" value={editData.date} onChange={v => setEditData({...editData, date: v})} />
                    <EditField label="Reference No" value={editData.reference_no} onChange={v => setEditData({...editData, reference_no: v})} />
                </div>
                <div className="grid grid-cols-3 gap-6 bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                    <EditField label="Net Amount" value={editData.net_amount} onChange={v => setEditData({...editData, net_amount: v})} />
                    <EditField label="Tax Amount" value={editData.tax_amount} onChange={v => setEditData({...editData, tax_amount: v})} />
                    <EditField label="Grand Total" value={editData.total_amount} onChange={v => setEditData({...editData, total_amount: v})} bold />
                </div>
            </div>

            <button 
                onClick={saveToDatabase}
                className="w-full mt-10 bg-indigo-600 hover:bg-indigo-700 text-white py-5 rounded-[2rem] font-black text-xl transition-all flex items-center justify-center gap-3 shadow-2xl shadow-indigo-200"
            >
                <Check /> Save to Database
            </button>
        </div>
      </div>
    </div>
  );
}

function EditField({ label, value, onChange, bold }) {
  return (
    <div className="space-y-1.5">
      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{label}</label>
      <input 
        type="text" 
        value={value} 
        onChange={e => onChange(e.target.value)}
        className={`w-full p-4 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 outline-none transition-all ${bold ? 'font-black text-2xl text-indigo-700' : 'font-bold text-slate-700'}`}
      />
    </div>
  );
}