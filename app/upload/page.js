"use client";
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, Loader2, Check, ArrowRight, Trash2, Eye, Files, FileStack, X, ShieldCheck, FileText, LayoutPanelTop, Receipt } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function BatchUploadPage() {
  const [mode, setMode] = useState('mixed'); 
  const [files, setFiles] = useState([]);
  const [isScanning, setIsScanning] = useState(false);
  const [batchResults, setBatchResults] = useState([]);
  const [verifyItem, setVerifyItem] = useState(null); 
  const router = useRouter();

  const handleFileChange = (e) => setFiles(Array.from(e.target.files));

  const startBatchScan = async () => {
    setIsScanning(true);
    const results = [];
    const delay = (ms) => new Promise(res => setTimeout(res, ms));

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append('file', file);
        formData.append('mode', mode);

        try {
            const exRes = await fetch('/api/extract', { method: 'POST', body: formData });
            const exData = await exRes.json();
            
            for (const item of exData.files) {
                if (results.length > 0) {
                    await delay(16000); 
                }

                const scRes = await fetch('/api/scan', { 
                    method: 'POST', 
                    body: JSON.stringify({ filePath: item.path, type: item.type }),
                    headers: { 'Content-Type': 'application/json' }
                });

                if (scRes.status === 429) {
                    alert("Rate limit reached. Please wait a minute or upgrade Mistral plan.");
                    setIsScanning(false);
                    return;
                }

                const scData = await scRes.json();
                if (scData.success) {
                    results.push({ ...scData.data, image_path: item.path, id: Math.random() });
                }
            }
        } catch (err) {
            console.error("Batch error:", err);
        }
    }
    setBatchResults(results);
    setIsScanning(false);
  };

  const saveAllToDB = async () => {
    await Promise.all(batchResults.map(item => fetch('/api/save', { method: 'POST', body: JSON.stringify(item), headers: { 'Content-Type': 'application/json' } })));
    router.push('/dashboard');
  };

  return (
    <div className="p-8 md:p-12 max-w-7xl mx-auto min-h-screen font-open">
      <AnimatePresence mode="wait">
        {batchResults.length === 0 ? (
          <motion.div 
            key="upload" 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-10"
          >
            <div className="flex flex-col md:flex-row justify-between items-end gap-6">
                <div>
                    <h1 className="text-3xl font-[800] font-jakarta text-slate-900 tracking-tighter">Invoice Automation</h1>
                    <p className="text-slate-400 font-semibold mt-3 uppercase text-[11px] tracking-[0.2em] flex items-center gap-2">
                        <ShieldCheck size={14} className="text-indigo-500" />  Secure Invoice Data Extraction & Excel Export
                    </p>
                </div>
                
                {/* TAB SELECTOR */}
                <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shadow-inner">
                    <button 
                        onClick={() => setMode('mixed')} 
                        className={`px-6 py-2.5 rounded-xl text-xs font-[800] font-jakarta uppercase transition-all flex items-center gap-2 ${mode === 'mixed' ? 'bg-white shadow-md text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        <Files size={16} /> IMAGES (JPG, PNG, ETC)
                    </button>
                    <button 
                        onClick={() => setMode('split-pdf')} 
                        className={`px-6 py-2.5 rounded-xl text-xs font-[800] font-jakarta uppercase transition-all flex items-center gap-2 ${mode === 'split-pdf' ? 'bg-white shadow-md text-red-600' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        <FileStack size={16} /> Multi-page PDF
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-[3rem] p-16 shadow-2xl shadow-indigo-100/40 border border-slate-100 text-center relative overflow-hidden transition-all hover:border-indigo-200">
              <input 
                type="file" 
                multiple={mode === 'mixed'} 
                accept={mode === 'mixed' ? "image/*,application/pdf,.zip" : "application/pdf"} 
                onChange={handleFileChange} 
                className="hidden" 
                id="multi-up" 
              />
              
              <label htmlFor="multi-up" className="cursor-pointer group block">
                <div className="p-16 border-4 border-dashed rounded-[2.5rem] border-slate-50 group-hover:border-indigo-400 group-hover:bg-indigo-50/30 transition-all duration-500">
                  <div className="bg-indigo-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform shadow-lg shadow-indigo-100">
                    <UploadCloud size={48} className="text-indigo-600" />
                  </div>
                  <p className="text-2xl font-[800] font-jakarta text-slate-800 tracking-tight">
                    {files.length > 0 ? `${files.length} Files Selected` : 'Select Invoices'}
                  </p>
                  <p className="text-slate-400 mt-2 font-medium">JPG, PNG, PDF or ZIP format</p>
                </div>
              </label>

              {files.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <button 
                        onClick={startBatchScan} 
                        disabled={isScanning} 
                        className="mt-12 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-6 rounded-[2rem] font-[800] font-jakarta text-xl shadow-2xl shadow-indigo-200 transition-all active:scale-[0.98] flex items-center justify-center gap-4"
                    >
                        {isScanning ? (
                            <><Loader2 className="animate-spin" /> System Scanning...</>
                        ) : (
                            <><ArrowRight /> Start Analysis Pipeline</>
                        )}
                    </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="review" 
            initial={{ opacity: 0, x: 50 }} 
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
             <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                    <h1 className="text-4xl font-[800] font-jakarta text-slate-900 tracking-tighter uppercase italic">Batch Verification</h1>
                    <p className="text-slate-400 text-xs font-bold tracking-[0.2em] mt-1">{batchResults.length} RECORDS PROCESSED BY AI</p>
                </div>
                <div className="flex gap-4">
                    <button onClick={() => setBatchResults([])} className="px-8 py-4 font-bold text-slate-400 hover:text-red-500 transition-colors uppercase text-[10px] tracking-widest">Discard Batch</button>
                    <button onClick={saveAllToDB} className="bg-indigo-600 hover:bg-indigo-700 text-white px-10 py-5 rounded-[2rem] font-[800] font-jakarta shadow-2xl shadow-indigo-200 flex items-center gap-3 transition-all active:scale-95">
                        <Check size={20} /> Commit to MySQL Database
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-[3rem] shadow-xl border border-slate-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50/80 border-b font-jakarta text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">
                        <tr>
                            <th className="px-10 py-7">Supplier Entity</th>
                            <th className="px-10 py-7">Billing Date</th>
                            <th className="px-10 py-7 text-right">Total Payable</th>
                            <th className="px-10 py-7"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {batchResults.map((item, idx) => (
                            <tr key={item.id} className="hover:bg-indigo-50/20 group transition-all duration-300">
                                <td className="px-10 py-6 font-[800] font-jakarta text-slate-800 uppercase text-sm tracking-tight">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600"><Receipt size={16}/></div>
                                        {item.supplier}
                                    </div>
                                </td>
                                <td className="px-10 py-6 text-sm font-semibold text-slate-400">{item.date}</td>
                                <td className="px-10 py-6 text-right font-[800] text-indigo-600 font-mono text-xl tracking-tighter">
                                    ${parseFloat(item.total_amount).toFixed(2)}
                                </td>
                                <td className="px-10 py-6 text-right flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                                    <button onClick={() => setVerifyItem({data: item, index: idx})} className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-indigo-600 shadow-sm transition-colors"><Eye size={18}/></button>
                                    <button onClick={() => setBatchResults(batchResults.filter(r => r.id !== item.id))} className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-red-500 shadow-sm transition-colors"><Trash2 size={18}/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side-by-Side Review Modal */}
      <AnimatePresence>
        {verifyItem && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-xl">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-[4rem] w-full max-w-7xl h-[92vh] shadow-2xl relative overflow-hidden flex border border-white/20"
            >
              <button onClick={() => setVerifyItem(null)} className="absolute top-10 right-10 z-[110] bg-slate-100 hover:bg-red-500 hover:text-white p-3 rounded-full transition-all duration-300 shadow-md">
                <X size={24}/>
              </button>
              
              <div className="w-1/2 p-10 bg-slate-50 flex flex-col border-r border-slate-200 shadow-inner">
                <p className="text-[10px] font-black font-jakarta uppercase text-slate-400 tracking-[0.2em] mb-6 ml-2">Document Proof</p>
                <div className="flex-1 bg-white rounded-[3rem] shadow-2xl p-8 flex items-center justify-center overflow-hidden border border-slate-100">
                    {verifyItem.data.image_path.toLowerCase().endsWith('.pdf') ? (
                        <iframe src={verifyItem.data.image_path} className="w-full h-full border-none rounded-2xl" />
                    ) : (
                        <img src={verifyItem.data.image_path} className="max-h-full rounded-2xl object-contain shadow-sm" alt="bill preview" />
                    )}
                </div>
              </div>

              <div className="w-1/2 p-16 overflow-y-auto bg-white flex flex-col">
                <div className="mb-12">
                    <h2 className="text-xs font-black font-jakarta text-indigo-600 uppercase tracking-[0.3em] mb-3">AI Verification Lab</h2>
                    <h3 className="text-4xl font-[800] font-jakarta text-slate-800 tracking-tighter uppercase leading-none">{verifyItem.data.supplier || 'Validation'}</h3>
                </div>
                
                <div className="space-y-8 flex-1">
                    <Field label="Supplier Name" value={verifyItem.data.supplier} onChange={v => { const nr = [...batchResults]; nr[verifyItem.index].supplier = v; setBatchResults(nr); setVerifyItem({...verifyItem, data: nr[verifyItem.index]}) }} />
                    <div className="grid grid-cols-2 gap-8">
                        <Field label="Bill Date" value={verifyItem.data.date} onChange={v => { const nr = [...batchResults]; nr[verifyItem.index].date = v; setBatchResults(nr); setVerifyItem({...verifyItem, data: nr[verifyItem.index]}) }} />
                        <Field label="Reference No" value={verifyItem.data.reference_no} onChange={v => { const nr = [...batchResults]; nr[verifyItem.index].reference_no = v; setBatchResults(nr); setVerifyItem({...verifyItem, data: nr[verifyItem.index]}) }} />
                    </div>
                    <div className="p-10 bg-indigo-50/50 rounded-[3rem] border border-indigo-100 shadow-inner">
                        <Field label="Grand Total Payable" value={verifyItem.data.total_amount} onChange={v => { const nr = [...batchResults]; nr[verifyItem.index].total_amount = v; setBatchResults(nr); setVerifyItem({...verifyItem, data: nr[verifyItem.index]}) }} bold />
                    </div>
                </div>
                
                <button 
                    onClick={() => setVerifyItem(null)} 
                    className="w-full mt-12 bg-indigo-600 hover:bg-indigo-700 text-white py-6 rounded-[2.5rem] font-[800] font-jakarta text-xl shadow-2xl shadow-indigo-200 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
                >
                    <Check /> Complete Verification
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Field({ label, value, onChange, bold }) {
  return (
    <div className="space-y-2">
      <label className="text-[10px] font-black font-jakarta text-slate-400 uppercase tracking-[0.2em] ml-2">{label}</label>
      <input 
        type="text" 
        value={value || ''} 
        onChange={e => onChange(e.target.value)} 
        className={`w-full p-5 rounded-[1.5rem] border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 outline-none transition-all duration-300 font-jakarta ${bold ? 'text-4xl font-[800] text-indigo-700 font-mono tracking-tighter' : 'font-bold text-slate-700'}`} 
      />
    </div>
  );
}