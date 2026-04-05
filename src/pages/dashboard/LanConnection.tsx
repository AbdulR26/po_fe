import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Wifi, Smartphone, X, Activity, QrCode, ShieldCheck, Zap, Globe } from "lucide-react";
import { QRCodeSVG } from 'qrcode.react';
import axios from 'axios';

// Konfigurasi Animasi
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { 
    y: 0, 
    opacity: 1, 
    transition: { type: 'spring', stiffness: 100, damping: 15 } 
  }
};

export default function LanConnection() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [devices, setDevices] = useState([]);
  const [serverInfo, setServerInfo] = useState({
    ip: '0.0.0.0',
    port: '8000',
    status: 'offline',
    qr_string: '',
    active_connections: 0
  });

  // Ambil Token dari LocalStorage (Pastikan key-nya sesuai dengan sistem login kamu)
  const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return { Authorization: `Bearer ${token}` };
  };

  // 1. Fetch Status Server & QR
  const fetchServerStatus = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/server-status', {
        headers: getAuthHeader()
      });
      setServerInfo(response.data);
    } catch (error) {
      setServerInfo(prev => ({ ...prev, status: 'offline' }));
      console.error("Server unreachable");
    }
  };

  // 2. Fetch Daftar Perangkat
  const fetchDevices = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/lan-devices', {
        headers: getAuthHeader()
      });
      setDevices(response.data);
    } catch (error) {
      console.error("Failed to fetch devices");
    }
  };

  // 3. Putuskan Koneksi (Kick)
  const handleKick = async (id) => {
    if (window.confirm("Putuskan koneksi perangkat ini?")) {
      try {
        await axios.post(`http://localhost:8000/api/lan-disconnect/${id}`, {}, {
          headers: getAuthHeader()
        });
        fetchDevices(); 
      } catch (error) {
        console.error("Gagal memutuskan koneksi");
      }
    }
  };

  const handleRestart = () => {
    setIsRefreshing(true);
    fetchServerStatus();
    fetchDevices();
    setTimeout(() => setIsRefreshing(false), 1500);
  };

  // Lifecycle & Polling
  useEffect(() => {
    fetchServerStatus();
    fetchDevices();
    
    const interval = setInterval(() => {
      fetchServerStatus();
      fetchDevices();
    }, 5000); // Sinkronisasi setiap 5 detik

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div 
      key="lan-sync-container"
      initial="hidden" 
      animate="visible" 
      variants={containerVariants} 
      className="space-y-8 p-2 text-left"
    >
      
      {/* HEADER SECTION */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border transition-colors duration-500 ${serverInfo.status === 'online' ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
              <span className="relative flex h-2.5 w-2.5">
                {serverInfo.status === 'online' && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                )}
                <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${serverInfo.status === 'online' ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
              </span>
              <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${serverInfo.status === 'online' ? 'text-emerald-600' : 'text-red-600'}`}>
                {serverInfo.status === 'online' ? 'Bridge System Online' : 'Server Disconnected'}
              </span>
            </div>
          </div>
          <h2 className="text-5xl font-black text-slate-900 tracking-tighter">
            LAN <span className="text-blue-600">Sync</span>
          </h2>
          <p className="text-slate-400 font-medium mt-1">Sistem otentikasi perangkat lokal ArsyPOS.</p>
        </div>
        
        <motion.button 
          whileHover={{ scale: 1.05 }} 
          whileTap={{ scale: 0.95 }}
          onClick={handleRestart}
          className="group flex items-center justify-center gap-3 px-10 py-5 bg-slate-900 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-slate-200 hover:bg-blue-600 transition-all"
        >
          <RefreshCw size={18} className={`${isRefreshing ? 'animate-spin' : 'group-hover:rotate-180'} transition-transform duration-700`} />
          {isRefreshing ? 'Syncing...' : 'Refresh System'}
        </motion.button>
      </motion.div>

      <div className="grid lg:grid-cols-12 gap-8">
        
        {/* LEFT: SERVER STATUS & QR */}
        <motion.div variants={itemVariants} className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-[3.5rem] p-10 border border-slate-100 shadow-xl shadow-slate-200/50 relative overflow-hidden group">
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-blue-400/10 rounded-full blur-[80px]"></div>
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-10">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">Server Endpoint</h3>
                <div className="p-2 bg-blue-50 rounded-xl text-blue-600"><Globe size={20} /></div>
              </div>
              
              <div className="space-y-1 mb-10">
                <motion.h4 layout className="text-5xl font-black text-slate-900 tracking-tighter">
                  {serverInfo.ip}
                </motion.h4>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Port {serverInfo.port}</span>
                  <div className="h-1 w-1 bg-slate-300 rounded-full"></div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active: {serverInfo.active_connections} Device</span>
                </div>
              </div>

              {/* DYNAMIC QR CODE */}
              <motion.div 
                whileHover={{ y: -8 }}
                transition={{ type: 'spring', stiffness: 300 }}
                className="bg-white p-8 rounded-[3rem] flex flex-col items-center justify-center border-4 border-slate-900 shadow-2xl relative group/qr overflow-hidden"
              >
                {serverInfo.qr_string ? (
                  <QRCodeSVG value={serverInfo.qr_string} size={160} level="H" />
                ) : (
                  <div className="w-[160px] h-[160px] bg-slate-50 flex items-center justify-center rounded-2xl animate-pulse">
                    <QrCode size={48} className="text-slate-200" />
                  </div>
                )}
                <div className="mt-6 px-6 py-2 bg-slate-900 rounded-full border border-slate-700 relative z-10">
                   <p className="text-[10px] font-black text-white uppercase tracking-widest">Scan to Connect</p>
                </div>
              </motion.div>
            </div>
          </div>

          <motion.div 
            whileHover={{ x: 5 }}
            className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden group"
          >
             <Zap className="absolute right-[-20px] bottom-[-20px] text-white/10 w-40 h-40" />
             <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-white/20 backdrop-blur-md rounded-lg"><ShieldCheck size={20} /></div>
                <span className="font-black text-sm uppercase tracking-widest">Security Tunnel</span>
             </div>
             <p className="text-sm text-blue-50 leading-relaxed font-medium">
                Hanya perangkat terdaftar yang dapat melakukan sinkronisasi data transaksi lokal.
             </p>
          </motion.div>
        </motion.div>

        {/* RIGHT: CONNECTED DEVICES */}
        <motion.div variants={itemVariants} className="lg:col-span-8 bg-white rounded-[3.5rem] p-10 border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col">
          <div className="flex items-center justify-between mb-12 px-2">
            <div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Perangkat Terhubung</h3>
              <p className="text-sm text-slate-400 font-medium italic">Monitor aktivitas kasir secara real-time.</p>
            </div>
          </div>

          <div className="grid gap-5">
            <AnimatePresence mode="popLayout">
              {devices.length > 0 ? (
                devices.map((device) => (
                  <motion.div 
                    key={device.id} 
                    layout
                    initial={{ opacity: 0, scale: 0.95, x: -20 }} 
                    animate={{ opacity: 1, scale: 1, x: 0 }} 
                    exit={{ opacity: 0, scale: 0.8, x: 50 }} 
                    whileHover={{ x: 10 }}
                    className="flex items-center justify-between p-7 bg-slate-50 border border-slate-100/50 hover:border-blue-200 hover:bg-white hover:shadow-2xl rounded-[2.5rem] transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-6 text-left">
                      <div className="relative">
                        <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                          <Smartphone size={28} strokeWidth={1.2} />
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 border-4 border-white rounded-full"></div>
                      </div>
                      <div>
                        <h4 className="font-black text-slate-800 text-lg tracking-tight">{device.name}</h4>
                        <div className="flex items-center gap-3 mt-1.5">
                          <span className="px-2 py-0.5 bg-slate-200 rounded text-[9px] font-black text-slate-500 uppercase">{device.device_model}</span>
                          <span className="text-xs font-mono font-bold text-blue-500">{device.ip_address}</span>
                          <span className="text-[10px] text-slate-400 font-bold uppercase italic">PIC: {device.user?.name || 'Unknown'}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-8">
                      <div className="hidden md:flex items-center gap-2">
                        <Activity size={14} className="text-emerald-500 animate-pulse" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-emerald-600">Authorized</span>
                      </div>
                      <motion.button 
                        whileTap={{ scale: 0.8 }} 
                        onClick={() => handleKick(device.id)}
                        className="p-4 bg-white text-slate-300 hover:text-red-500 hover:shadow-xl rounded-2xl transition-all"
                      >
                        <X size={20} />
                      </motion.button>
                    </div>
                  </motion.div>
                ))
              ) : (
                <motion.div 
                  key="empty-state"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="border-4 border-dotted border-slate-100 rounded-[3rem] p-12 flex flex-col items-center justify-center text-center group"
                >
                   <motion.div 
                    animate={{ y: [0, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="w-16 h-16 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-300 mb-4 group-hover:text-blue-500"
                   >
                     <Wifi size={32} />
                   </motion.div>
                   <p className="text-base font-black text-slate-500 uppercase tracking-widest leading-none">Menunggu Koneksi...</p>
                   <p className="text-xs text-slate-400 mt-2">Gunakan aplikasi ArsyPOS Kasir untuk memindai kode QR.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}