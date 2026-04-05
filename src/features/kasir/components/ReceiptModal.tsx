import { motion } from "framer-motion";
import { getStorageUrl } from "../../../api/axios";
import type { SettingsData } from "../types";

interface OrderItem {
  name: string;
  qty: number;
  price: number;
}

interface OrderData {
  order_number: string;
  date: string;
  cashier: string;
  items: OrderItem[];
  total: number;
  pay: number;
  change: number;
}

interface Props {
  order: OrderData;
  settings?: SettingsData; // 🔥 optional biar aman
  onClose: () => void;
}

const ReceiptModal = ({ order, settings, onClose }: Props) => {
  if (!order) return null;

  // 🔥 SAFE SETTINGS (ANTI CRASH)
  const safeSettings: SettingsData = {
    name: settings?.name || "TOKO",
    logo: settings?.logo || null,
    address: settings?.address || "-",
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white w-[320px] rounded-xl p-4 shadow-xl print-area"
      >
        {/* HEADER */}
        <div className="text-center border-b pb-2 mb-2">
          
          {/* LOGO */}
          {safeSettings.logo ? (
            <img
              src={getStorageUrl(safeSettings.logo)}
              className="w-12 h-12 mx-auto mb-1 object-contain"
            />
          ) : (
            <div className="w-12 h-12 mx-auto mb-1 bg-black text-white flex items-center justify-center rounded">
              {safeSettings.name?.[0]}
            </div>
          )}

          <h2 className="font-bold text-sm">{safeSettings.name}</h2>
          <p className="text-[10px] text-slate-500">
            {safeSettings.address}
          </p>
        </div>

        {/* INFO */}
        <div className="text-xs mb-2">
          <p>No: {order.order_number}</p>
          <p>Tanggal: {order.date}</p>
          <p>Kasir: {order.cashier}</p>
        </div>

        {/* ITEMS */}
        <div className="border-t border-b py-2 text-xs space-y-1 max-h-[200px] overflow-auto">
          {order.items.map((item, i) => (
            <div key={i}>
              <div className="flex justify-between">
                <span className="truncate">{item.name}</span>
                <span>{item.qty}x</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Rp {item.price.toLocaleString()}</span>
                <span>Rp {(item.qty * item.price).toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>

        {/* TOTAL */}
        <div className="text-xs mt-2 space-y-1">
          <div className="flex justify-between font-bold">
            <span>Total</span>
            <span>Rp {order.total.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span>Bayar</span>
            <span>Rp {order.pay.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span>Kembali</span>
            <span>Rp {order.change.toLocaleString()}</span>
          </div>
        </div>

        {/* FOOTER */}
        <div className="text-center text-[10px] text-slate-400 mt-3">
          Terima kasih 🙏
        </div>

        {/* ACTION */}
        <div className="flex gap-2 mt-4 print:hidden">
          <button
            onClick={() => window.print()}
            className="flex-1 bg-black text-white py-2 rounded-lg"
          >
            Print
          </button>
          <button
            onClick={onClose}
            className="flex-1 border py-2 rounded-lg"
          >
            Tutup
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default ReceiptModal;