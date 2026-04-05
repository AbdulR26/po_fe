import { LogOut, MapPin } from "lucide-react";
import { getStorageUrl } from "../../../api/axios";
interface Settings {
  name?: string;
  logo?: string;
  address?: string;
}

interface User {
  name?: string;
}

interface Props {
  settings: Settings;
  user: User;
  onLogout: () => void;
}

const Header = ({ settings, user, onLogout }: Props) => {
  return (
    <div className="flex items-center justify-between bg-white px-6 py-4 rounded-2xl shadow-md border border-slate-200">

      {/* LEFT */}
      <div className="flex items-center gap-4">
        
        {/* LOGO */}
        {settings.logo ? (
          <img
            src={getStorageUrl(settings.logo)}
            className="w-12 h-12 rounded-xl object-cover shadow"
          />
        ) : (
          <div className="w-12 h-12 rounded-xl bg-black text-white flex items-center justify-center font-black text-lg shadow">
            {settings.name?.[0] || "S"}
          </div>
        )}

        {/* INFO TOKO */}
        <div>
          <h1 className="text-base font-black text-slate-800 tracking-tight">
            {settings.name || "Nama Toko"}
          </h1>

          <div className="flex items-center gap-1 text-slate-400 mt-0.5">
            <MapPin size={12} />
            <p className="text-xs truncate max-w-[220px]">
              {settings.address || "-"}
            </p>
          </div>
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-4">

        {/* USER */}
        <div className="hidden sm:flex flex-col items-end">
          <p className="text-xs text-slate-400">Kasir</p>
          <p className="text-sm font-bold text-slate-700">
            {user?.name || "User"}
          </p>
        </div>

        {/* AVATAR */}
        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-600">
          {user?.name?.[0] || "U"}
        </div>

        {/* LOGOUT */}
        <button
          onClick={onLogout}
          className="w-10 h-10 flex items-center justify-center rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-100 transition"
        >
          <LogOut size={18} />
        </button>
      </div>
    </div>
  );
};

export default Header;