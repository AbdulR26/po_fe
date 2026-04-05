import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import LanConnection from "./dashboard/LanConnection";
import ProductManager from "./product/ProductManager";
import Setting from "./setting/Setting";
import SyncData from "./product/SyncData";
import User from "./user/User";
import Log from "./log/Log";
import Order from "./Order/Order";
import Po from "./po/po";
import { Search, Bell, ShieldCheck, LogOut, ChevronDown, Globe } from "lucide-react";
import api from "../api/axios";
import ProductImport from "./product/ProductImport";

export default function DashboardLayout() {
  // 1. Inisialisasi State (Persistence)
  const [activeMenu, setActiveMenu] = useState(() => {
    return localStorage.getItem("arsypos_active_menu") || "dashboard";
  });

  const [userData, setUserData] = useState({ name: "Admin", username: "admin" });
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const navigate = useNavigate();

  // 2. Simpan menu ke localStorage
  useEffect(() => {
    localStorage.setItem("arsypos_active_menu", activeMenu);
  }, [activeMenu]);

  // 3. Auth Check
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!savedUser || !token) {
      navigate("/login");
    } else {
      setUserData(JSON.parse(savedUser));
    }
  }, [navigate]);

  // 4. Logout Handler
  const handleLogout = async () => {
    try {
      await api.post("/logout");
    } catch (error) {
      console.error("Logout gagal:", error);
    } finally {
      localStorage.clear();
      navigate("/login");
    }
  };

  // 5. Render Logic Update (Disesuaikan dengan ID Sub-menu Sidebar)
  const renderActiveContent = () => {
    switch (activeMenu) {
      case "dashboard": 
        return <div className="p-10 text-2xl font-black text-slate-300">DASHBOARD OVERVIEW</div>;
      
      case "products": 
        return <ProductManager />; // Menampilkan List Produk
      
      case "product-import": 
        return (
          <ProductImport />
        );

      case "lan": return <LanConnection />;
      case "sync": return <SyncData />;
      case "settings": return <Setting />;
      case "users": return <User />;
      case "po": return <Po />;
      case "log": return <Log/>;
      case 'order-history': return <Order/>
      
      default:
        return (
          <div className="h-[60vh] flex flex-col items-center justify-center text-center p-20 border-4 border-dashed border-slate-100 rounded-[4rem] animate-in fade-in duration-700">
            <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-200 mb-6">
              <Search size={40} />
            </div>
            <h3 className="text-2xl font-black text-slate-300 uppercase tracking-tighter italic">
              Modul {activeMenu} Sedang Dirakit...
            </h3>
            <p className="text-slate-300 text-sm mt-2 font-bold uppercase tracking-widest">ArsyPOS v2.0</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden font-sans">
      {/* Sidebar dengan props state management */}
      <Sidebar active={activeMenu} setActive={setActiveMenu} />

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* TOPBAR */}
        <header className="h-24 bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center justify-between px-10 shrink-0 z-20">
          <div className="flex items-center gap-6">
            <div className="relative group hidden lg:block">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search size={18} className="text-slate-300 group-focus-within:text-blue-500 transition-colors" />
              </div>
              <input 
                type="text" 
                className="block w-80 pl-11 pr-4 py-3 bg-slate-50 border border-transparent rounded-[1.2rem] text-sm font-medium placeholder:text-slate-400 focus:bg-white focus:ring-4 focus:ring-blue-500/5 focus:border-blue-200 transition-all outline-none" 
                placeholder="Cari transaksi atau produk..." 
              />
            </div>
            
            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-xl border border-emerald-100/50">
               <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
               <span className="text-[10px] font-black text-emerald-600 uppercase tracking-wider">Server Online</span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <button className="p-3 text-slate-400 hover:bg-slate-50 hover:text-blue-600 rounded-xl transition-all relative">
                <Bell size={20} />
                <span className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
              </button>
              <button className="p-3 text-slate-400 hover:bg-slate-50 rounded-xl transition-all">
                <Globe size={20} />
              </button>
            </div>

            <div className="h-8 w-[1px] bg-slate-100 mx-2"></div>

            <div className="relative">
              <button 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className={`flex items-center gap-3 p-1.5 pr-4 rounded-2xl transition-all ${showProfileMenu ? 'bg-slate-50' : 'hover:bg-slate-50'}`}
              >
                <div className="w-11 h-11 rounded-[1.1rem] bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg border-2 border-white">
                  <ShieldCheck size={22} />
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-sm font-black text-slate-800 leading-none">{userData.name}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">@{userData.username}</p>
                </div>
                <ChevronDown size={16} className={`text-slate-300 transition-transform duration-300 ${showProfileMenu ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Profile */}
              {showProfileMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowProfileMenu(false)}></div>
                  <div className="absolute right-0 mt-3 w-56 bg-white border border-slate-100 rounded-[1.5rem] shadow-2xl p-2 z-20 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                    <button className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 hover:text-blue-600 rounded-xl transition-all">
                       <ShieldCheck size={18} className="text-slate-400" /> Profil Saya
                    </button>
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-500 hover:bg-red-50 rounded-xl transition-all"
                    >
                       <LogOut size={18} /> Keluar Sistem
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* AREA KONTEN UTAMA */}
       <section className="flex-1 overflow-y-auto p-10">
          <div className="max-w-8xl mx-auto">
            {renderActiveContent()}
          </div>
        </section>
        
      </main>
    </div>
  );
} 