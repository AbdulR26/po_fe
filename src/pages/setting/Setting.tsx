import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Store, Lock, Smartphone, Bell, 
  Save, Camera, Check, ShieldCheck 
} from "lucide-react";

export default function Setting() {
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', icon: User, label: 'Profil' },
    { id: 'store', icon: Store, label: 'Toko' },
    { id: 'security', icon: Lock, label: 'Keamanan' },
    { id: 'device', icon: Smartphone, label: 'Perangkat' },
    { id: 'notif', icon: Bell, label: 'Notifikasi' },
  ];

  return (
    // Hapus p-6/p-10, pakai p-0 agar benar-benar mepet ke tepi layar
    <div className="w-full min-h-screen bg-white">
      
      {/* HEADER SECTION - Full Width dengan Border Bottom */}
      <div className="w-full border-b border-slate-100 bg-white sticky top-0 z-20">
        <div className="px-6 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">System Configuration</h2>
            <p className="text-slate-400 text-sm font-medium">Kelola seluruh parameter ArsyPOS dalam satu panel luas.</p>
          </div>
          
          <div className="flex items-center gap-4">
             <span className="hidden sm:block text-[10px] font-black text-slate-300 uppercase tracking-widest">v2.4.0-Stable</span>
             <motion.button 
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-xl shadow-blue-100 hover:bg-slate-900 transition-all"
            >
              <Save size={18} /> Simpan Perubahan
            </motion.button>
          </div>
        </div>

        {/* HORIZONTAL NAV - Menempel ke Border Bottom Header */}
        <div className="px-6 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all relative whitespace-nowrap ${
                activeTab === tab.id ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
              {activeTab === tab.id && (
                <motion.div 
                  layoutId="activeTabUnderline" 
                  className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-t-full" 
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN CONTENT - Tanpa pembatas lebar (Max-Width dihapus) */}
      <div className="w-full px-6 py-10">
        <AnimatePresence mode="wait">
          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="flex flex-col gap-12"
            >
              {/* Profile Section - Menggunakan Flex Row yang Luas */}
              <div className="flex flex-col lg:flex-row gap-12 lg:items-start">
                
                {/* Left Side: Avatar & Info */}
                <div className="lg:w-1/4 space-y-4">
                   <div className="relative inline-block">
                      <div className="w-32 h-32 bg-slate-50 rounded-[2.5rem] border border-slate-100 flex items-center justify-center overflow-hidden">
                        <User size={48} className="text-slate-200" />
                      </div>
                      <button className="absolute -bottom-2 -right-2 p-2.5 bg-white border border-slate-100 rounded-2xl shadow-sm text-blue-600 hover:bg-blue-50 transition-all">
                        <Camera size={18} />
                      </button>
                   </div>
                   <div>
                      <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
                        Abdul Rohman
                        <Check size={16} className="text-blue-500 bg-blue-50 rounded-full p-0.5" />
                      </h3>
                      <p className="text-sm text-slate-400 font-medium leading-relaxed">
                        Anda masuk sebagai Super Admin. Anda memiliki akses penuh ke pengaturan sinkronisasi LAN dan database.
                      </p>
                   </div>
                </div>

                {/* Right Side: Form Fields - Dibuat Grid 3 Kolom agar Luas ke Samping */}
                <div className="flex-1">
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                    {[
                      { label: 'Display Name', val: 'Abdul Rohman' },
                      { label: 'Username', val: 'abdulrohman' },
                      { label: 'Email Address', val: 'abdul@arsypos.dev' },
                      { label: 'Phone Number', val: '+62 812-3456-7890' },
                      { label: 'Position', val: 'Lead Developer', readOnly: true },
                      { label: 'Location', val: 'Office Center' },
                    ].map((field, index) => (
                      <div key={index} className="space-y-2 group">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 group-focus-within:text-blue-600 transition-colors">
                          {field.label}
                        </label>
                        <input 
                          type="text" 
                          defaultValue={field.val}
                          disabled={field.readOnly}
                          className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none font-bold text-slate-700 transition-all disabled:opacity-50"
                        />
                      </div>
                    ))}
                  </div>
                  
                  {/* Bio / Deskripsi yang memanjang luas */}
                  <div className="mt-10 space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">About Account</label>
                    <textarea 
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl h-32 outline-none focus:bg-white focus:border-blue-500 font-medium text-slate-600 transition-all"
                      placeholder="Tambahkan catatan pendek mengenai akun ini..."
                    />
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {activeTab !== 'profile' && (
            <motion.div 
              key="other"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="py-40 flex flex-col items-center text-center"
            >
              <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mb-6">
                <ShieldCheck size={48} className="text-slate-200" strokeWidth={1.5} />
              </div>
              <h4 className="text-lg font-black text-slate-800 uppercase tracking-tighter">Feature Implementation</h4>
              <p className="text-slate-400 text-sm max-w-xs mx-auto mt-2">Modul ini sedang disinkronkan dengan database cloud ArsyPOS.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}