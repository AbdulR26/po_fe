import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  RefreshCw, CloudSync, ArrowUp, ArrowDown, 
  Package, ShoppingCart, CheckCircle2, Database, 
  Clock, ChevronRight, Activity, Layers, Zap, ShieldCheck 
} from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } }
};

export default function SyncData() {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);

  const handleSync = () => {
    setIsSyncing(true);
    setSyncProgress(0);
    
    const interval = setInterval(() => {
      setSyncProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsSyncing(false);
            setSyncProgress(0);
          }, 1500);
          return 100;
        }
        return prev + 5;
      });
    }, 100);
  };

  return (
    <motion.div 
      initial="hidden" animate="visible" variants={containerVariants}
      className="space-y-8 p-2 text-left"
    >
      {/* 1. HEADER */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-3">
             <div className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full">
                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">
                  {isSyncing ? "Establishing Secure Tunnel..." : "Cloud Handshake Active"}
                </p>
             </div>
          </div>
          <h2 className="text-5xl font-black text-slate-900 tracking-tighter leading-none">
            Sync <span className="text-blue-600">Center</span>
          </h2>
          <p className="text-slate-400 font-medium mt-2 tracking-tight">Penyelarasan operasional lokal ArsyPOS dengan server pusat.</p>
        </div>

        <motion.button 
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={handleSync}
          disabled={isSyncing}
          className={`relative group overflow-hidden flex items-center gap-4 px-10 py-5 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] transition-all shadow-2xl ${
            isSyncing ? 'bg-blue-600 text-white shadow-blue-200' : 'bg-slate-900 text-white shadow-slate-200 hover:bg-blue-600'
          }`}
        >
          <RefreshCw size={20} className={isSyncing ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-700'} />
          {isSyncing ? `Syncing ${syncProgress}%` : 'Jalankan Sinkronisasi'}
          
          {/* Animasi Loading Bar di dalam Button */}
          {isSyncing && (
            <motion.div 
              initial={{ x: "-100%" }}
              animate={{ x: `${syncProgress - 100}%` }}
              className="absolute bottom-0 left-0 h-1 bg-white/30 w-full"
            />
          )}
        </motion.button>
      </motion.div>

      {/* 2. MAIN STATUS CARDS DENGAN ANIMASI PROSES */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Card: Penjualan (Upload) */}
        <motion.div variants={itemVariants} className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/50 relative overflow-hidden group">
          {/* Background Particles saat Sync */}
          <AnimatePresence>
            {isSyncing && (
              <motion.div className="absolute inset-0 pointer-events-none">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ y: 200, opacity: 0, x: Math.random() * 300 }}
                    animate={{ y: -50, opacity: [0, 1, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.3 }}
                    className="absolute w-1 h-8 bg-emerald-400/30 rounded-full"
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex justify-between items-start mb-8 relative z-10">
            <div className={`p-4 rounded-2xl transition-all duration-500 ${isSyncing ? 'bg-emerald-500 text-white scale-110 shadow-lg shadow-emerald-200' : 'bg-emerald-50 text-emerald-600'}`}>
              <ShoppingCart size={24} />
            </div>
            <div className="text-right">
               <div className="flex items-center gap-1 text-emerald-500 font-black text-[10px] uppercase tracking-widest">
                  <ArrowUp size={12} className={isSyncing ? "animate-bounce" : ""} /> Push Data
               </div>
               <p className="text-2xl font-black text-slate-800">14 <span className="text-xs text-slate-400 font-bold uppercase tracking-tighter">Nota</span></p>
            </div>
          </div>
          <h3 className="font-black text-slate-800 uppercase tracking-tight relative z-10">Transaksi Penjualan</h3>
          <p className="text-sm text-slate-400 mt-2 leading-relaxed relative z-10">Mengirim nota transaksi offline ke dashboard cloud.</p>
        </motion.div>

        {/* Card: Produk (Download) */}
        <motion.div variants={itemVariants} className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/50 relative overflow-hidden group">
          {/* Background Particles saat Sync */}
          <AnimatePresence>
            {isSyncing && (
              <motion.div className="absolute inset-0 pointer-events-none">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ y: -50, opacity: 0, x: Math.random() * 300 }}
                    animate={{ y: 200, opacity: [0, 1, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.3 }}
                    className="absolute w-1 h-8 bg-blue-400/30 rounded-full"
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex justify-between items-start mb-8 relative z-10">
            <div className={`p-4 rounded-2xl transition-all duration-500 ${isSyncing ? 'bg-blue-600 text-white scale-110 shadow-lg shadow-blue-200' : 'bg-blue-50 text-blue-600'}`}>
              <Package size={24} />
            </div>
            <div className="text-right">
               <div className="flex items-center gap-1 text-blue-500 font-black text-[10px] uppercase tracking-widest">
                  <ArrowDown size={12} className={isSyncing ? "animate-bounce" : ""} /> Pull Data
               </div>
               <p className="text-2xl font-black text-slate-800">2 <span className="text-xs text-slate-400 font-bold uppercase tracking-tighter">Changes</span></p>
            </div>
          </div>
          <h3 className="font-black text-slate-800 uppercase tracking-tight relative z-10">Master Data & Stok</h3>
          <p className="text-sm text-slate-400 mt-2 leading-relaxed relative z-10">Memperbarui harga dan stok produk dari panel admin.</p>
        </motion.div>

        {/* Card: Health Score */}
        <motion.div variants={itemVariants} className="bg-slate-900 p-8 rounded-[3rem] text-white relative overflow-hidden group">
          {/* Animasi Pulse Zap */}
          <motion.div 
            animate={isSyncing ? { opacity: [0.1, 0.3, 0.1], scale: [1, 1.1, 1] } : {}}
            transition={{ repeat: Infinity, duration: 1 }}
            className="absolute right-[-20px] bottom-[-20px]"
          >
            <Zap className="text-blue-500 w-40 h-40 blur-xl" />
          </motion.div>
          
          <div className="relative z-10 h-full flex flex-col justify-between">
            <div>
               <h3 className="text-xs font-black text-blue-400 uppercase tracking-[0.3em] mb-2">Sync Health</h3>
               <p className="text-4xl font-black tracking-tighter">
                {isSyncing ? `${(syncProgress * 0.982).toFixed(1)}%` : "98.2%"}
               </p>
            </div>
            <div className="space-y-3">
               <div className="flex justify-between text-[10px] font-black uppercase tracking-widest opacity-60">
                  <span>{isSyncing ? "Processing Data Path..." : "Last Alignment: 14m Ago"}</span>
               </div>
               <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: '98.2%' }} 
                    animate={isSyncing ? { width: `${syncProgress}%` } : { width: '98.2%' }}
                    className="h-full bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.8)]"
                  />
               </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* 3. ACTIVITY LOG */}
      <motion.div variants={itemVariants} className="bg-white rounded-[3.5rem] p-10 border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden relative">
          {/* Efek Garis Bergerak di Background saat Sync */}
          <AnimatePresence>
            {isSyncing && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-blue-500/20 to-transparent"
              >
                <motion.div 
                  animate={{ x: ["-100%", "100%"] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                  className="w-1/2 h-full bg-blue-500"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between mb-8 px-2 relative z-10">
             <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-50 rounded-lg"><Activity size={18} className="text-slate-400" /></div>
                <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm">Log Penyelarasan</h3>
             </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 relative z-10">
            {[
              { type: 'upload', title: 'Sinkron Penjualan Shift Pagi', time: '10:45 AM', size: '124 KB' },
              { type: 'download', title: 'Update Harga Menu Mochi', time: '09:12 AM', size: '15 KB' },
            ].map((log, i) => (
              <motion.div 
                key={i} whileHover={{ y: -5 }}
                className="flex items-center justify-between p-5 bg-slate-50 border border-slate-100 rounded-[2rem] hover:bg-white hover:shadow-lg transition-all"
              >
                <div className="flex items-center gap-4">
                   <div className={`p-3 rounded-2xl ${log.type === 'upload' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-500/10 text-blue-500'}`}>
                      {log.type === 'upload' ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
                   </div>
                   <div className="text-left">
                      <p className="text-sm font-black text-slate-800 tracking-tight">{log.title}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{log.time}</p>
                   </div>
                </div>
                <CheckCircle2 size={18} className="text-emerald-500" />
              </motion.div>
            ))}
          </div>
      </motion.div>
    </motion.div>
  );
}