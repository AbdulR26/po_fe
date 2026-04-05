import { useState, useEffect } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { User, Lock, LogIn, Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";
import { useAuth } from "../features/auth/useAuth";
import { getSettings } from "../features/auth/authAPI";

const STORAGE_URL = "http://localhost:8000/storage";

export default function Login() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [storeData, setStoreData] = useState({
    name: "ArsyPOS",
    logo: "/logo-demo.png",
    banner: "/banner-demo.jpg",
  });

  const { login, loading, error } = useAuth();
  const navigate = useNavigate();

  // ✅ Fetch Settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await getSettings();
        const data = res.data?.data;

        if (data) {
          setStoreData({
            name: data.name || "ArsyPOS",
            logo: data.logo ? `${STORAGE_URL}/${data.logo}` : "/logo-demo.png",
            banner: data.banner ? `${STORAGE_URL}/${data.banner}` : "/banner-demo.jpg",
          });
        }
      } catch (err) {
        console.error("Gagal ambil setting:", err);
      }
    };

    fetchSettings();
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const result = await login(form);

    if (result?.role === "admin") {
      window.location.href = "/dashboard";
    } else if (result?.role === "kasir") {
      window.location.href = "/kasir";
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white sm:bg-slate-50 px-4">
      <div className="w-full max-w-md bg-white rounded-[3rem] overflow-hidden shadow">
        
        {/* Banner */}
        <div className="h-44">
          <img src={storeData.banner} className="w-full h-full object-cover" />
        </div>

        <div className="p-8 -mt-12 flex flex-col items-center">
          
          {/* Logo */}
          <img src={storeData.logo} className="w-24 h-24 rounded-2xl border-4 border-white shadow-xl" />

          {/* Title */}
          <h1 className="text-2xl font-bold mt-4">{storeData.name}</h1>

          {/* Error */}
          {error && (
            <div className="w-full mt-4 p-3 bg-red-50 text-red-600 rounded-xl flex items-center gap-2">
              <AlertCircle size={18} /> {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="w-full mt-6 space-y-4">
            
            <div className="relative">
              <User className="absolute left-3 top-3 text-gray-400" />
              <input
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Username"
                className="w-full pl-10 py-3 border rounded-xl"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-3 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Password"
                className="w-full pl-10 pr-10 py-3 border rounded-xl"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <button className="w-full bg-blue-600 text-white py-3 rounded-xl flex justify-center items-center gap-2">
              {loading ? <Loader2 className="animate-spin" /> : "Login"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}