import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FilePlus, Search, Filter, Truck, 
  PackageCheck, Clock, FileText, 
  ChevronRight, MoreVertical, Building2,
  Calendar, CheckCircle2, AlertCircle
} from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1 }
};

export default function Po() {
  const [searchTerm, setSearchTerm] = useState("");

  // Simulasi Data Purchase Order ArsyPOS
  const orders = [
    { 
      id: "PO-2026-001", 
      supplier: "Sentra Mochi Bahan", 
      date: "24 Mar 2026", 
      total: "Rp 2.450.000", 
      status: "Sent", // Pending, Sent, Received
      items: 12 
    },
    { 
      id: "PO-2026-002", 
      supplier: "Grosir Plastik Arsy", 
      date: "25 Mar 2026", 
      total: "Rp 850.000", 
      status: "Received", 
      items: 5 
    },
    { 
      id: "PO-2026-003", 
      supplier: "Susu Segar Supplier", 
      date: "25 Mar 2026", 
      total: "Rp 1.200.000", 
      status: "Pending", 
      items: 8 
    },
  ];

  const getStatusStyle = (status: string) => {
    switch(status) {
      case 'Received': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'Sent': return 'bg-blue-50 text-blue-600 border-blue-100';
      default: return 'bg-amber-50 text-amber-600 border-amber-100';
    }
  };

  return (
    <motion.div 
      initial="hidden" animate="visible" variants={containerVariants}
      className="space-y-8 p-2 text-left"
    >
      {/* HEADER SECTION */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-5xl font-black text-slate-900 tracking-tighter leading-none">
            Purchase <span className="text-blue-600">Orders</span>
          </h2>
          <p className="text-slate-400 font-medium mt-2 tracking-tight">Manajemen pemesanan stok barang ke supplier.</p>
        </div>
        <motion.button 
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          className="flex items-center justify-center gap-3 px-8 py-5 bg-blue-600 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-blue-200"
        >
          <FilePlus size={18} /> Buat PO Baru
        </motion.button>
      </motion.div>

      {/* SEARCH & STATS */}
      <motion.div variants={itemVariants} className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 relative group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Cari PO ID atau nama supplier..."
            className="w-full pl-16 pr-6 py-5 bg-white border border-slate-100 rounded-[2.5rem] shadow-xl shadow-slate-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="lg:col-span-4 flex gap-4">
            <div className="flex-1 bg-slate-900 rounded-[2rem] p-4 text-white flex items-center gap-4">
                <div className="p-2 bg-white/10 rounded-xl"><Truck size={20} className="text-blue-400" /></div>
                <div>
                    <p className="text-[10px] font-black uppercase opacity-60 tracking-widest">Active PO</p>
                    <p className="text-lg font-black">12 Orders</p>
                </div>
            </div>
        </div>
      </motion.div>

      {/* PO LIST TABLE-STYLE CARDS */}
      <div className="space-y-4">
        <AnimatePresence>
          {orders.map((order) => (
            <motion.div 
              key={order.id}
              variants={itemVariants}
              whileHover={{ x: 10 }}
              className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-xl shadow-slate-200/40 flex flex-col md:flex-row md:items-center justify-between gap-6 group"
            >
              <div className="flex flex-col md:flex-row md:items-center gap-8">
                {/* Order ID & Icon */}
                <div className="flex items-center gap-5">
                   <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                      <FileText size={24} />
                   </div>
                   <div>
                      <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{order.id}</p>
                      <h3 className="text-lg font-black text-slate-800 tracking-tight">{order.supplier}</h3>
                   </div>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 md:flex gap-8">
                  <div className="space-y-1">
                    <p className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest"><Calendar size={12}/> Tgl Order</p>
                    <p className="text-sm font-bold text-slate-700">{order.date}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest"><PackageCheck size={12}/> Item</p>
                    <p className="text-sm font-bold text-slate-700">{order.items} Produk</p>
                  </div>
                </div>
              </div>

              {/* Status & Price */}
              <div className="flex items-center justify-between md:justify-end gap-8 border-t md:border-t-0 pt-4 md:pt-0">
                <div className="text-right">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Biaya</p>
                  <p className="text-lg font-black text-slate-900">{order.total}</p>
                </div>
                
                <div className={`px-4 py-2 rounded-xl border font-black text-[10px] uppercase tracking-widest flex items-center gap-2 ${getStatusStyle(order.status)}`}>
                  {order.status === 'Received' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                  {order.status}
                </div>

                <button className="p-3 hover:bg-slate-50 rounded-xl transition-all">
                  <ChevronRight size={20} className="text-slate-300 group-hover:text-blue-600" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* QUICK ACTIONS FOOTER */}
      <motion.div variants={itemVariants} className="bg-blue-50 rounded-[2.5rem] p-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-blue-100 shadow-lg shadow-blue-100/20">
         <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-200"><Building2 size={24} /></div>
            <div>
               <h4 className="font-black text-slate-800 uppercase tracking-tight leading-tight">Database Supplier</h4>
               <p className="text-xs text-slate-500 font-medium">Anda memiliki 8 supplier aktif yang terdaftar.</p>
            </div>
         </div>
         <button className="px-6 py-3 bg-white text-blue-600 border border-blue-200 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all">
            Kelola Daftar Supplier
         </button>
      </motion.div>

    </motion.div>
  );
}