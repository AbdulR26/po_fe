import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import Login from "./pages/Login";
import Settings from "./pages/Settings";
import Dashboard from "./pages/DashboardLayout";
import Kasir from "./pages/kasir/Kasir"; 
import { Loader2 } from "lucide-react";

export default function App() {
  const [configLoaded, setConfigLoaded] = useState(false);
  const [hasConfig, setHasConfig] = useState(false);

  useEffect(() => {
    const checkStoreConfig = async () => {
      try {
        const response = await axios.get("http://localhost:8000/api/settings");
        // Jika exists true, berarti sudah ada setting
        if (response.data.exists) {
          setHasConfig(true);
        } else {
          setHasConfig(false);
        }
      } catch (error) {
        console.error("Connection Error:", error);
        setHasConfig(false); // Default ke settings jika error koneksi/data kosong
      } finally {
        setConfigLoaded(true);
      }
    };

    checkStoreConfig();
  }, []);

  // Tampilkan Loading Screen saat mengecek database
  if (!configLoaded) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-white">
        <Loader2 className="animate-spin text-blue-600 mb-4" size={48} />
        <p className="text-slate-500 font-bold animate-pulse uppercase tracking-widest text-xs">
          Checking System ArsyPOS...
        </p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Jalur Otomatis */}
        <Route 
          path="/" 
          element={hasConfig ? <Navigate to="/login" /> : <Navigate to="/settings" />} 
        />

        <Route path="/login" element={<Login />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/kasir" element={<Kasir />} />
        
        {/* Tambahkan Dashboard nanti di sini */}
      </Routes>
    </BrowserRouter>
  );
}