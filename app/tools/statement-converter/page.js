"use client";
import { useState } from 'react';
import * as XLSX from 'xlsx';
import { FileDown, Upload, Loader2, Table } from 'lucide-react';

export default function StatementConverter() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      // NOTE: Pointing to the new API path
      const res = await fetch('/api/statement-convert', { 
        method: 'POST', 
        body: formData 
      });
      const json = await res.json();
      
      if (json.success) {
        setData(json.data);
      } else {
        alert("Parsing Error: " + json.error);
      }
    } catch (err) {
      alert("System Error");
    } finally {
      setLoading(false);
    }
  };

  const downloadExcel = () => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "BankStatement");
    XLSX.writeFile(wb, "Bank_Statement_Converted.xlsx");
  };

  return (
    <div className="p-10 max-w-7xl mx-auto font-jakarta">
      <div className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-5xl font-[800] text-slate-900 tracking-tighter">Statement Studio</h1>
          <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em] mt-2 italic">PDF to Excel deterministic engine</p>
        </div>
        {data.length > 0 && (
          <button onClick={downloadExcel} className="bg-emerald-600 hover:bg-emerald-700 text-white px-10 py-4 rounded-[2rem] font-[800] text-sm uppercase flex items-center gap-3 shadow-xl transition-all active:scale-95">
            <FileDown size={20} /> Export Converted Table
          </button>
        )}
      </div>

      {!data.length ? (
        <div className="bg-white border-4 border-dashed border-slate-50 rounded-[4rem] p-32 text-center shadow-2xl shadow-indigo-50/50">
            <input type="file" accept=".pdf" onChange={handleUpload} className="hidden" id="pdf-up" />
            <label htmlFor="pdf-up" className="cursor-pointer group block">
                {loading ? (
                    <Loader2 className="animate-spin mx-auto text-indigo-600 mb-6" size={80} />
                ) : (
                    <div className="bg-indigo-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-all shadow-lg shadow-indigo-100">
                        <Upload className="text-indigo-600" size={40} />
                    </div>
                )}
                <p className="text-2xl font-[800] text-slate-800 tracking-tight">{loading ? "Reading PDF Blocks..." : "Drop Bank Statement Here"}</p>
                <p className="text-slate-400 mt-2 font-medium">Supports Bank of Scotland / UK Standard Layouts</p>
            </label>
        </div>
      ) : (
        <div className="bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 border-b text-[10px] font-black uppercase text-slate-400 tracking-widest font-jakarta">
              <tr>
                <th className="px-8 py-6">Transaction Date</th>
                <th className="px-8 py-6">Description Detail</th>
                <th className="px-8 py-6 text-right">In</th>
                <th className="px-8 py-6 text-right">Out</th>
                <th className="px-8 py-6 text-right">Final Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {data.map((row, i) => (
                <tr key={i} className="hover:bg-indigo-50/20 transition-all group">
                  <td className="px-8 py-5 font-bold text-slate-800 text-sm uppercase tracking-tight">{row.Date}</td>
                  <td className="px-8 py-5 text-slate-400 font-medium text-xs uppercase">{row.Description}</td>
                  <td className="px-8 py-5 text-right text-emerald-600 font-[800] font-mono">{row["Money In (£)"] ? `+£${row["Money In (£)"]}` : ""}</td>
                  <td className="px-8 py-5 text-right text-red-500 font-[800] font-mono">{row["Money Out (£)"] ? `-£${row["Money Out (£)"]}` : ""}</td>
                  <td className="px-8 py-5 text-right font-black text-slate-900 font-mono text-lg tracking-tighter">£{row["Balance (£)"]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}