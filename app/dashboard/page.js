"use client";
import { useEffect, useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { FileSpreadsheet, Eye, Trash2, Calendar, ChevronLeft, ChevronRight, Hash, CheckSquare, Square, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion'; 

export default function Dashboard() {
  const [invoices, setInvoices] = useState([]);
  const [dates, setDates] = useState({ start: '', end: '' });
  const [selectedIds, setSelectedIds] = useState([]); // Multiple selection state
  
  // PAGINATION STATE
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // MODAL STATE
  const [modal, setModal] = useState({ isOpen: false, id: null, name: '', isBulk: false });

  const fetchInvoices = () => {
    fetch('/api/invoices').then(res => res.json()).then(data => setInvoices(data));
  };

  useEffect(() => { fetchInvoices(); }, []);

  // --- FILTER LOGIC ---
  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => {
      if (!dates.start || !dates.end) return true;
      const itemDate = inv.created_at.split('T')[0]; 
      return itemDate >= dates.start && itemDate <= dates.end;
    });
  }, [invoices, dates]);

  // --- PAGINATION LOGIC ---
  const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredInvoices.slice(indexOfFirstItem, indexOfLastItem);

  // --- SELECTION LOGIC ---
  const toggleSelect = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === currentItems.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(currentItems.map(i => i.id));
    }
  };

  const handleDelete = async () => {
    if (modal.isBulk) {
        // Bulk Delete Loop
        await Promise.all(selectedIds.map(id => 
            fetch(`/api/invoices/${id}`, { method: 'DELETE' })
        ));
        setSelectedIds([]);
    } else {
        // Single Delete
        await fetch(`/api/invoices/${modal.id}`, { method: 'DELETE' });
    }
    setModal({ ...modal, isOpen: false });
    fetchInvoices();
  };

  const exportExcel = () => {
    const targetData = selectedIds.length > 0 
        ? invoices.filter(i => selectedIds.includes(i.id)) 
        : filteredInvoices;

    const dataToExport = targetData.map(({ image_path, ...rest }) => rest);
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Financial_Report");
    XLSX.writeFile(wb, "BillFlow_Report.xlsx");
  };

  return (
    <div className="p-8 md:p-12 max-w-7xl mx-auto font-open min-h-screen">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-10 gap-8">
        <div>
          <h1 className="text-3xl font-[800] font-jakarta text-slate-900 tracking-tighter">Document Records</h1>
          <p className="text-slate-400 font-bold text-[11px] tracking-[0.2em] mt-2 flex items-center gap-2">
            <Hash size={12} className="text-indigo-500" /> TOTAL RECORDS: {filteredInvoices.length}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
            {/* DATE FILTER UI */}
            <div className="flex items-center gap-3 px-5 py-3 bg-white rounded-2xl border border-slate-100 shadow-sm">
                <Calendar size={16} className="text-slate-400" />
                <input type="date" onChange={e => {setDates({...dates, start: e.target.value}); setCurrentPage(1)}} className="text-[11px] font-black outline-none uppercase font-jakarta text-slate-600" />
                <span className="text-[10px] font-black text-slate-300">TO</span>
                <input type="date" onChange={e => {setDates({...dates, end: e.target.value}); setCurrentPage(1)}} className="text-[11px] font-black outline-none uppercase font-jakarta text-slate-600" />
            </div>

            <button onClick={exportExcel} className="bg-slate-900 text-white px-8 py-3.5 rounded-2xl text-xs font-[800] font-jakarta uppercase flex items-center gap-2 hover:bg-indigo-600 transition-all shadow-lg">
                <FileSpreadsheet size={18} /> {selectedIds.length > 0 ? `Export Selected (${selectedIds.length})` : 'Export List'}
            </button>
        </div>
      </div>

      {/* BULK ACTION BAR */}
      <AnimatePresence>
        {selectedIds.length > 0 && (
            <motion.div 
                initial={{ y: -20, opacity: 0 }} 
                animate={{ y: 0, opacity: 1 }} 
                exit={{ y: -20, opacity: 0 }}
                className="mb-6 bg-indigo-600 p-4 rounded-[1.5rem] flex items-center justify-between shadow-xl shadow-indigo-200"
            >
                <div className="flex items-center gap-4 ml-4">
                    <CheckSquare className="text-white" size={20} />
                    <span className="text-white font-[800] font-jakarta text-sm uppercase tracking-widest">
                        {selectedIds.length} Items Selected
                    </span>
                </div>
                <button 
                    onClick={() => setModal({ isOpen: true, isBulk: true, name: `${selectedIds.length} items` })}
                    className="bg-white text-red-600 px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-red-50 transition-colors"
                >
                    <Trash2 size={14} /> Bulk Delete
                </button>
            </motion.div>
        )}
      </AnimatePresence>

      {/* DATA TABLE */}
      <div className="bg-white rounded-[3rem] shadow-2xl shadow-slate-200/60 border border-white overflow-hidden relative">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] border-b border-slate-100 font-jakarta">
              <th className="px-8 py-7 w-10">
                <button onClick={toggleSelectAll} className="text-slate-300 hover:text-indigo-600 transition-colors">
                    {selectedIds.length === currentItems.length && currentItems.length > 0 ? <CheckSquare size={20}/> : <Square size={20}/>}
                </button>
              </th>
              <th className="px-6 py-7">Supplier Entity</th>
              <th className="px-6 py-7">Billing Date</th>
              <th className="px-6 py-7 text-right">Total Payable</th>
              <th className="px-10 py-7 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {currentItems.length > 0 ? currentItems.map(inv => (
              <tr key={inv.id} className={`transition-all duration-300 group ${selectedIds.includes(inv.id) ? 'bg-indigo-50/50' : 'hover:bg-slate-50/80'}`}>
                <td className="px-8 py-6">
                    <button onClick={() => toggleSelect(inv.id)} className={`${selectedIds.includes(inv.id) ? 'text-indigo-600' : 'text-slate-200 hover:text-slate-400'} transition-colors`}>
                        {selectedIds.includes(inv.id) ? <CheckSquare size={20}/> : <Square size={20}/>}
                    </button>
                </td>
                <td className="px-6 py-6">
                    <p className="font-[800] font-jakarta text-slate-800 uppercase text-sm tracking-tight">{inv.supplier}</p>
                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Ref: {inv.reference_no}</p>
                </td>
                <td className="px-6 py-6 text-sm font-bold text-slate-400 font-jakarta">{inv.bill_date}</td>
                <td className="px-6 py-6 text-right">
                    <span className={`text-xl font-[800] font-jakarta tracking-tighter font-mono ${selectedIds.includes(inv.id) ? 'text-indigo-700' : 'text-slate-900'}`}>
                        ${parseFloat(inv.total_amount).toFixed(2)}
                    </span>
                </td>
                <td className="px-10 py-6 text-right flex justify-end gap-3 transition-all translate-x-2 group-hover:translate-x-0">
                  <Link href={`/dashboard/view/${inv.id}`} className="p-3 text-slate-400 hover:text-indigo-600 bg-white border border-slate-100 rounded-xl shadow-sm">
                    <Eye size={18} />
                  </Link>
                  <button onClick={() => setModal({ isOpen: true, id: inv.id, name: inv.supplier, isBulk: false })} className="p-3 text-slate-400 hover:text-red-600 bg-white border border-slate-100 rounded-xl shadow-sm">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            )) : (
                <tr><td colSpan="5" className="py-32 text-center text-slate-300 font-black uppercase tracking-widest text-[10px]">No records match criteria</td></tr>
            )}
          </tbody>
        </table>

        {/* PAGINATION FOOTER */}
        <div className="bg-slate-50/50 p-6 border-t border-slate-100 flex items-center justify-between">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredInvoices.length)} of {filteredInvoices.length}
            </p>
            <div className="flex items-center gap-2">
                <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-400 disabled:opacity-20 hover:text-indigo-600 shadow-sm"><ChevronLeft size={18} /></button>
                {[...Array(totalPages)].map((_, i) => (
                    <button key={i} onClick={() => setCurrentPage(i + 1)} className={`w-10 h-10 rounded-xl text-xs font-black transition-all ${currentPage === i + 1 ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-100'}`}>{i + 1}</button>
                ))}
                <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-400 disabled:opacity-20 hover:text-indigo-600 shadow-sm"><ChevronRight size={18} /></button>
            </div>
        </div>
      </div>

      {/* SHARED DELETE MODAL (Works for Single and Bulk) */}
      {modal.isOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white rounded-[3.5rem] w-full max-w-md shadow-2xl p-10 text-center border border-white/20">
                <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-8">
                    <Trash2 size={44} className="text-red-500" />
                </div>
                <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">Confirm Delete</h3>
                <p className="text-slate-400 mt-4 font-medium text-sm">
                    Are you sure you want to remove <span className="text-slate-800 font-black uppercase underline decoration-red-200">{modal.name}</span> permanently?
                </p>
                <div className="flex gap-4 mt-10">
                    <button onClick={() => setModal({...modal, isOpen: false})} className="flex-1 py-4 font-bold text-slate-400 uppercase text-[10px] tracking-widest">Cancel</button>
                    <button onClick={handleDelete} className="flex-1 bg-red-500 text-white py-4 rounded-2xl font-black shadow-xl shadow-red-100 uppercase text-[10px] tracking-widest active:scale-95 transition-all">Yes, Delete</button>
                </div>
            </div>
          </div>
      )}
    </div>
  );
}