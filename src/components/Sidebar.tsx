import React, { useState, useEffect } from "react";
import { 
  LayoutDashboard, Package, ShoppingCart, History, Truck, Users, 
  Settings, RefreshCw, Wifi, LogOut, ChevronDown, Database, FileUp, ClipboardList 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getSettings } from "../features/settings/settingsAPI";
import type { SettingsData } from "../features/settings/settingsAPI";
import { getStorageUrl } from "../api/axios";

const menu = [
  { name: "Dashboard", icon: <LayoutDashboard size={20} />, id: "dashboard" },
  { 
    name: "Orders", 
    icon: <ShoppingCart size={20} />, 
    id: "orders_parent",
    children: [
      { name: "Order History", icon: <History size={16} />, id: "order-history"},
    ]
  },
  { 
    name: "Products", 
    icon: <Package size={20} />, 
    id: "products_parent", 
    children: [
      { name: "Product List", icon: <Database size={16} />, id: "products" },
      { name: "Import Product", icon: <FileUp size={16} />, id: "product-import" },
    ]
  },
  { name: "PO Supplier", icon: <Truck size={20} />, id: "po" },
  { name: "User Management", icon: <Users size={20} />, id: "users" },
  { name: "Local Area (LAN)", icon: <Wifi size={20} />, id: "lan" },
  { name: "Sync Data", icon: <RefreshCw size={20} />, id: "sync" },
  { 
    name: "Settings", 
    icon: <Settings size={20} />, 
    id: "setting_parent",
    children: [ 
      { name: "System Setting", icon: <Settings size={16} />, id: "settings" },
      { name: "Activity Log", icon: <ClipboardList size={16} />, id: "log" },
    ]
  },
];

interface SidebarProps {
  active: string;
  setActive: (id: string) => void;
}

interface FormType {
  name: string;
  address: string;
  phone: string;
}

export default function Sidebar({ active, setActive }: SidebarProps) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [form, setForm] = useState<FormType>({
    name: "",
    address: "",
    phone: "",
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await getSettings();
        // Berdasarkan log JSON: data ada di res.data.data
        const fetchedData = res.data.data;

        setSettings(fetchedData); // Untuk ambil path logo
        setForm({
          name: fetchedData.name || "",
          address: fetchedData.address || "",
          phone: fetchedData.phone || "",
        });
      } catch (error) {
        console.error("Gagal memuat settings sidebar:", error);
      }
    };
    fetchSettings();
  }, []);

  useEffect(() => {
    menu.forEach(item => {
      if (item.children?.some(child => child.id === active)) {
        setOpenDropdown(item.id);
      }
    });
  }, [active]);

  const handleLogout = () => {
    if (window.confirm("Keluar dari sistem?")) {
      localStorage.clear();
      window.location.href = "/login";
    }
  };

  return (
    <aside className="w-72 bg-white border-r border-slate-100 flex flex-col h-screen shrink-0 z-30 font-sans">
      
      {/* BRAND LOGO AREA (DINAMIS) */}
      <div className="p-8 flex items-center gap-4">
        {settings?.logo ? (
          <img 
            src={getStorageUrl(settings.logo)} 
            alt="Logo" 
            className="w-12 h-12 rounded-2xl object-cover shadow-lg shadow-blue-100 border-2 border-white"
          />
        ) : (
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-black shadow-lg shadow-blue-200 text-xl">
            {form.name ? form.name.charAt(0).toUpperCase() : "A"}
          </div>
        )}
        
        <div className="flex flex-col">
          <span className="font-black text-lg tracking-tight text-slate-800 uppercase leading-none">
            {form.name || "ArsyPOS"}
          </span>
          <span className="text-[10px] font-bold text-slate-400 mt-1 tracking-widest uppercase">
            {form.phone || "Official Store"}
          </span>
        </div>
      </div>

      {/* NAVIGATION MENU */}
      <nav className="flex-1 px-4 space-y-2 overflow-y-auto custom-scrollbar">
        {menu.map((item) => {
          const hasChildren = !!item.children;
          const isOpen = openDropdown === item.id;
          const isParentActive = hasChildren && item.children?.some(c => c.id === active);
          const isSingleActive = active === item.id;
          const isActive = isSingleActive || isParentActive;

          return (
            <div key={item.id} className="space-y-1">
              <button
                onClick={() => {
                  if (hasChildren) {
                    setOpenDropdown(isOpen ? null : item.id);
                  } else {
                    setActive(item.id);
                    setOpenDropdown(null);
                  }
                }}
                className={`w-full flex items-center justify-between gap-4 px-5 py-4 rounded-[1.8rem] transition-all duration-300 group ${
                  isActive 
                    ? "bg-blue-500 text-white shadow-xl shadow-slate-200" 
                    : "text-slate-400 hover:bg-slate-50 hover:text-slate-600"
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className={isActive ? "text-white" : "group-hover:text-blue-500 transition-colors"}>
                    {item.icon}
                  </span>
                  <span className="font-bold text-sm tracking-tight">{item.name}</span>
                </div>
                
                {hasChildren && (
                  <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ChevronDown size={16} className={isActive ? "text-white/50" : "text-slate-300"} />
                  </motion.div>
                )}
              </button>

              <AnimatePresence>
                {hasChildren && isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden flex flex-col gap-1 ml-6 border-l-2 border-slate-100 mt-1"
                  >
                    {item.children?.map((child) => (
                      <button
                        key={child.id}
                        onClick={() => setActive(child.id)}
                        className={`flex items-center gap-4 px-8 py-3 rounded-xl transition-all ${
                          active === child.id 
                            ? "text-blue-600 font-black bg-blue-50/50" 
                            : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <div className={`w-1.5 h-1.5 rounded-full transition-all ${active === child.id ? 'bg-blue-600 scale-150 shadow-[0_0_8px_rgba(37,99,235,0.5)]' : 'bg-slate-200'}`} />
                        <span className="text-[10px] uppercase tracking-widest font-black">{child.name}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>

      {/* FOOTER / LOGOUT */}
      <div className="p-6 border-t border-slate-50">
        <button onClick={handleLogout} className="w-full flex items-center gap-4 px-5 py-4 rounded-[1.5rem] text-red-500 hover:bg-red-50 transition-all font-black text-xs uppercase tracking-[0.2em]">
          <LogOut size={20} /> Logout
        </button>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #f1f5f9; border-radius: 10px; }
      `}</style>
    </aside>
  );
}