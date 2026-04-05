import { Wallet, CreditCard, Receipt } from "lucide-react";
import type { PaymentMethod } from "../types";

interface Props {
  total: number;
  payAmount: number;
  setPayAmount: (val: number) => void;
  paymentMethods: PaymentMethod[];
  selectedMethod: number;
  setMethod: (id: number) => void;
  onCheckout: () => void;
}

const PaymentPanel = ({
  total,
  payAmount,
  setPayAmount,
  paymentMethods,
  selectedMethod,
  setMethod,
  onCheckout,
}: Props) => {
  const change = payAmount - total;

  const format = (val: number) =>
    new Intl.NumberFormat("id-ID").format(val);

  return (
    <div className="w-80 h-full flex flex-col bg-white border-l border-slate-200 p-4">

      {/* HEADER TOTAL */}
      <div className="bg-gradient-to-r from-indigo-500 to-blue-500 rounded-2xl p-6 text-white shadow-lg">
        <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 mb-1">
          Total Tagihan
        </p>
        <h2 className="text-4xl font-black tracking-tight">
          <span className="text-sm mr-1 opacity-70">Rp</span>
          {format(total)}
        </h2>
      </div>

      {/* CONTENT */}
      <div className="flex-1 flex flex-col gap-6 mt-4">

        {/* PAYMENT METHOD */}
        <div className="space-y-3">
          <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">
            Metode Bayar
          </label>

          <div className="grid grid-cols-2 gap-2">
            {paymentMethods.map((m) => {
              const isActive = selectedMethod === m.id;

              return (
                <button
                  key={m.id}
                  onClick={() => setMethod(m.id)}
                  className={`flex flex-col items-center justify-center gap-2 py-4 rounded-xl text-[11px] font-bold uppercase transition-all border
                    ${
                      isActive
                        ? "bg-indigo-50 border-indigo-500 text-indigo-600 shadow"
                        : "bg-white border-slate-200 text-slate-400 hover:border-indigo-300"
                    }`}
                >
                  {m.method_name.toLowerCase().includes("tunai") ? (
                    <Wallet size={18} />
                  ) : (
                    <CreditCard size={18} />
                  )}
                  {m.method_name}
                </button>
              );
            })}
          </div>
        </div>

        {/* INPUT BAYAR */}
        <div className="space-y-3">
          <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">
            Diterima
          </label>

          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-400">
              Rp
            </span>

            <input
              type="number"
              className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl text-2xl font-bold outline-none focus:bg-white focus:border-indigo-500 transition text-center"
              value={payAmount || ""}
              placeholder="0"
              onChange={(e) => setPayAmount(Number(e.target.value))}
            />
          </div>
        </div>

        {/* KEMBALIAN */}
        <div className="mt-auto p-4 bg-slate-50 rounded-xl border border-slate-200">
          <div className="flex justify-between items-center">
            
            <div>
              <p className="text-[9px] font-bold uppercase text-slate-400 tracking-widest">
                Kembali
              </p>

              <p
                className={`text-xl font-black ${
                  change >= 0 ? "text-slate-800" : "text-rose-500"
                }`}
              >
                Rp {format(change < 0 ? 0 : change)}
              </p>
            </div>

            <button
              onClick={() => setPayAmount(total)}
              className="px-4 py-2 bg-indigo-500 text-white text-xs font-bold uppercase rounded-lg hover:bg-indigo-600 transition"
            >
              PAS
            </button>
          </div>
        </div>
      </div>

      {/* CHECKOUT */}
      <button
        onClick={onCheckout}
        disabled={payAmount < total}
        className={`mt-4 w-full py-5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition
          ${
            payAmount < total
              ? "bg-slate-200 text-slate-400"
              : "bg-indigo-500 text-white hover:bg-indigo-600 shadow-lg"
          }`}
      >
        SELESAIKAN <Receipt size={18} />
      </button>
    </div>
  );
};

export default PaymentPanel;