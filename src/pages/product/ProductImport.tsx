import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileUp, CheckCircle2, Loader2, FileSpreadsheet, Trash2,
  ArrowRight, Layers, Clock, Database, ShieldCheck,
  AlertTriangle, FilterX, Sparkles, Zap
} from "lucide-react";
import api from "../../api/axios";

interface ImportRow {
  id: number;
  name: string;
  status: 'pending' | 'success' | 'error';
  message?: string;
  time?: string;
}

export default function ProductImport() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | 'success' | 'error'>('all');
  const [isDownloading, setIsDownloading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- FUNGSI DOWNLOAD TEMPLATE ---
  const handleDownloadTemplate = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      const response = await api.get('/products/template', {
        responseType: 'blob',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });

      const contentDisposition = response.headers['content-disposition'];
      let filename = 'Template_Produk.xlsx';
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?([^";]+)"?/);
        if (filenameMatch) filename = filenameMatch[1];
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error download template:', error);
      alert('Gagal mengunduh template. Pastikan server aktif.');
    } finally {
      setIsDownloading(false);
    }
  };

  // --- FUNGSI START IMPORT (REAL BACKEND) ---
  const handleStartImport = async () => {
    if (!file) return;

    setStatus("processing");
    setProgress(0);
    setRows([]); // Reset log sebelumnya

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/products/import', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const results = response.data; // Array dari backend: [{id, name, status, message, time}]

      // Simulasi visual: menampilkan hasil satu per satu agar animasinya terasa "Live"
      for (let i = 0; i < results.length; i++) {
        const currentItem = results[i];

        // Update Progress
        setProgress(Math.round(((i + 1) / results.length) * 100));

        // Tambahkan baris ke state rows
        setRows(prev => [currentItem, ...prev]);

        // Berikan sedikit delay 100ms agar mata user bisa mengikuti
        await new Promise(r => setTimeout(r, 100));
      }

      setStatus("finished");
    } catch (error: any) {
      console.error('Import error:', error);
      setStatus("idle");
      alert(error.response?.data?.message || 'Terjadi kesalahan saat import data.');
    }
  };

  const reset = () => {
    setFile(null);
    setStatus("idle");
    setProgress(0);
    setRows([]);
    setActiveFilter('all');
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const successCount = rows.filter(r => r.status === 'success').length;
  const errorCount = rows.filter(r => r.status === 'error').length;
  const filteredRows = rows.filter(row => activeFilter === 'all' ? true : row.status === activeFilter);

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-10 font-sans selection:bg-indigo-100">

      {/* --- BACKGROUND DECOR --- */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-100/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100/40 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-8xl mx-auto space-y-10">

        {/* --- HEADER --- */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="space-y-3">
            <h1 className="text-5xl font-black tracking-tight text-slate-900 leading-none">
              Import <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 bg-clip-text text-transparent">Product</span>
            </h1>
            <p className="text-slate-500 font-medium max-w-md italic">Sinkronisasi data inventaris massal dengan validasi real-time.</p>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleDownloadTemplate}
            disabled={isDownloading}
            className="group flex items-center gap-3 px-6 py-4 bg-white border border-slate-200 rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest text-slate-600 shadow-xl shadow-slate-200/50 transition-all hover:bg-emerald-50"
          >
            {isDownloading ? (
              <Loader2 size={18} className="animate-spin text-emerald-500" />
            ) : (
              <FileSpreadsheet size={18} className="text-emerald-500 group-hover:rotate-12 transition-transform" />
            )}
            {isDownloading ? 'Downloading...' : 'Get Template'}
          </motion.button>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">

          {/* --- LEFT: MAIN LOGIC --- */}
          <div className="lg:col-span-8 space-y-6">
            <AnimatePresence mode="wait">
              {status === "idle" ? (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  onClick={() => fileInputRef.current?.click()}
                  className="relative group border-2 border-dashed border-indigo-200 bg-white/60 backdrop-blur-md rounded-[3rem] p-20 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-500 transition-all duration-500 overflow-hidden"
                >
                  <input type="file" ref={fileInputRef} hidden accept=".xlsx, .csv" onChange={(e) => setFile(e.target.files?.[0] || null)} />

                  <div className="w-24 h-24 bg-gradient-to-tr from-indigo-600 to-blue-500 text-white rounded-[2rem] flex items-center justify-center mb-8 shadow-2xl shadow-indigo-200 group-hover:rotate-6 transition-transform">
                    <FileUp size={36} />
                  </div>

                  <h4 className="text-xl font-black text-slate-800 tracking-tight text-center px-4">
                    {file ? file.name : "Klik atau Taruh Berkas Inventaris di Sini"}
                  </h4>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-4">Support .XLSX & .CSV ONLY</p>

                  {file && (
                    <button onClick={(e) => { e.stopPropagation(); reset(); }} className="absolute top-8 right-8 p-4 bg-red-50 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all shadow-sm">
                      <Trash2 size={20} />
                    </button>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="active"
                  layoutId="board"
                  className="bg-white rounded-[3.5rem] border border-slate-100 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.08)] overflow-hidden"
                >
                  {/* Progress Glow Area */}
                  <div className="p-10 bg-gradient-to-br from-indigo-50/30 via-white to-blue-50/20">
                    <div className="flex justify-between items-end mb-8">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
                          <Loader2 size={28} className={status === 'processing' ? 'animate-spin' : ''} />
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] mb-1">Status Sinkronisasi</p>
                          <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-none italic uppercase">
                            {status === 'finished' ? 'Selesai' : activeFilter}
                          </h3>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-6xl font-black tracking-tighter bg-gradient-to-t from-indigo-600 to-blue-500 bg-clip-text text-transparent">
                          {progress}<span className="text-xl">%</span>
                        </span>
                      </div>
                    </div>
                    <div className="h-4 bg-slate-100 rounded-full overflow-hidden p-1 shadow-inner relative">
                      <motion.div
                        className="h-full bg-gradient-to-r from-indigo-600 via-blue-500 to-indigo-600 rounded-full relative"
                        animate={{ width: `${progress}%` }}
                        transition={{ ease: "circOut" }}
                      >
                        <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.2)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.2)_50%,rgba(255,255,255,0.2)_75%,transparent_75%,transparent)] bg-[length:30px_30px] animate-[move_2s_linear_infinite]" />
                      </motion.div>
                    </div>
                  </div>

                  {/* Enhanced Log List */}
                  <div className="p-8 space-y-3 bg-white max-h-[500px] overflow-y-auto custom-scrollbar min-h-[400px]">
                    <AnimatePresence mode="popLayout">
                      {filteredRows.length > 0 ? (
                        filteredRows.map((row, index) => (
                          <motion.div
                            key={`${row.id}-${index}`}
                            layout
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className={`flex items-center justify-between p-5 rounded-[2rem] border transition-all duration-300 ${row.status === 'success' ? 'bg-emerald-50/30 border-emerald-100/50' :
                                row.status === 'error' ? 'bg-rose-50/30 border-rose-100/50' : 'bg-slate-50/50 border-transparent'
                              }`}
                          >
                            <div className="flex items-center gap-5">
                              <div className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-black ${row.status === 'success' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-100' :
                                  row.status === 'error' ? 'bg-rose-500 text-white shadow-lg shadow-rose-100' : 'bg-white text-slate-300 border border-slate-100'
                                }`}>
                                <span className="text-[8px] opacity-60 mb-0.5 uppercase tracking-tighter">Row</span>
                                <span className="text-sm">{row.id}</span>
                              </div>
                              <div>
                                <p className="text-sm font-black text-slate-800 tracking-tight">{row.name}</p>
                                <div className="flex items-center gap-3 mt-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                  <Clock size={10} /> {row.time}
                                  <span className={row.status === 'success' ? 'text-emerald-500 font-black' : row.status === 'error' ? 'text-rose-500 font-black' : 'text-slate-300'}>
                                    • {row.message || 'Processing...'}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="mr-2">
                              {row.status === 'success' ? <CheckCircle2 className="text-emerald-500" size={22} /> :
                                row.status === 'error' ? <AlertTriangle className="text-rose-500" size={22} /> :
                                  <Sparkles className="animate-pulse text-indigo-400" size={18} />}
                            </div>
                          </motion.div>
                        ))
                      ) : (
                        <div className="flex flex-col items-center justify-center py-24 text-slate-200">
                          <FilterX size={64} strokeWidth={1} />
                          <p className="text-xs font-black uppercase tracking-[0.3em] mt-6 text-slate-300 italic">Data Tidak Ditemukan</p>
                        </div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* --- RIGHT: ANALYTICS --- */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-10">
            <div className="bg-white/70 backdrop-blur-xl rounded-[3.5rem] p-8 border border-white shadow-2xl shadow-indigo-100/50">
              <div className="flex justify-between items-center mb-10 px-2">
                <h5 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 flex items-center gap-3">
                  <Layers size={14} /> Sesi Analytics
                </h5>
                {activeFilter !== 'all' && (
                  <button onClick={() => setActiveFilter('all')} className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[9px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-colors">Reset</button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  disabled={status === 'idle'}
                  onClick={() => setActiveFilter(activeFilter === 'success' ? 'all' : 'success')}
                  className={`relative p-8 rounded-[2.5rem] transition-all duration-500 overflow-hidden ${activeFilter === 'success'
                      ? 'bg-gradient-to-tr from-emerald-600 to-teal-400 text-white shadow-2xl shadow-emerald-200'
                      : 'bg-emerald-50/40 text-emerald-800 hover:bg-emerald-100/30 border border-emerald-100/50'
                    }`}
                >
                  <div className="flex justify-between items-start relative z-10">
                    <div>
                      <p className={`text-[10px] font-black uppercase tracking-[0.2em] mb-2 ${activeFilter === 'success' ? 'text-emerald-100' : 'text-emerald-500'}`}>Berhasil</p>
                      <p className="text-5xl font-black tracking-tighter leading-none">{successCount}</p>
                    </div>
                    <CheckCircle2 size={32} className={activeFilter === 'success' ? 'opacity-40' : 'text-emerald-200'} />
                  </div>
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  disabled={status === 'idle'}
                  onClick={() => setActiveFilter(activeFilter === 'error' ? 'all' : 'error')}
                  className={`relative p-8 rounded-[2.5rem] transition-all duration-500 overflow-hidden ${activeFilter === 'error'
                      ? 'bg-gradient-to-tr from-rose-600 to-orange-400 text-white shadow-2xl shadow-rose-200'
                      : 'bg-rose-50/40 text-rose-800 hover:bg-rose-100/30 border border-rose-100/50'
                    }`}
                >
                  <div className="flex justify-between items-start relative z-10">
                    <div>
                      <p className={`text-[10px] font-black uppercase tracking-[0.2em] mb-2 ${activeFilter === 'error' ? 'text-rose-100' : 'text-rose-500'}`}>Gagal Sinkron</p>
                      <p className="text-5xl font-black tracking-tighter leading-none">{errorCount}</p>
                    </div>
                    <AlertTriangle size={32} className={activeFilter === 'error' ? 'opacity-40' : 'text-rose-200'} />
                  </div>
                </motion.button>
              </div>

              {status === "finished" && (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mt-10">
                  <button onClick={reset} className="w-full py-6 bg-slate-900 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.3em] shadow-2xl hover:bg-black transition-all group flex items-center justify-center gap-4">
                    Konfirmasi Selesai <CheckCircle2 size={18} className="group-hover:scale-125 transition-transform" />
                  </button>
                </motion.div>
              )}
            </div>

            <div className="p-8 bg-gradient-to-br from-indigo-600 to-indigo-900 rounded-[3rem] text-white shadow-2xl shadow-indigo-300 relative overflow-hidden">
              <div className="relative z-10 space-y-4">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                  <ShieldCheck size={28} />
                </div>
                <p className="text-sm font-bold leading-relaxed">
                  Data dienkripsi otomatis oleh sistem ArsyPOS sebelum diproses ke Database Cloud.
                </p>
              </div>
              <div className="absolute top-[-20px] right-[-20px] w-32 h-32 bg-white/10 rounded-full blur-3xl" />
            </div>
          </div>
        </div>

        {/* --- FLOATING START BUTTON --- */}
        {file && status === "idle" && (
          <motion.div initial={{ y: 100 }} animate={{ y: 0 }} className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50">
            <button
              onClick={handleStartImport}
              className="flex items-center gap-4 px-12 py-7 bg-indigo-600 text-white rounded-full font-black text-sm uppercase tracking-[0.3em] shadow-[0_25px_60px_-10px_rgba(79,70,229,0.5)] hover:scale-105 hover:bg-indigo-700 transition-all group"
            >
              Proses Data Sekarang <ArrowRight size={20} className="group-hover:translate-x-3 transition-transform" />
            </button>
          </motion.div>
        )}

        <style>{`
          @keyframes move {
            0% { background-position: 0 0; }
            100% { background-position: 30px 0; }
          }
          .custom-scrollbar::-webkit-scrollbar { width: 5px; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        `}</style>
      </div>
    </div>
  );
}