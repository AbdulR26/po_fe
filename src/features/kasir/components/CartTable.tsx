import { Plus, Minus, Trash2 } from "lucide-react";
import type { CartItem } from "../types";

interface Props {
  cart: CartItem[];
  updateQty: (id: number, delta: number) => void;
  removeItem: (id: number) => void;
}

const CartTable = ({ cart, updateQty, removeItem }: Props) => {
  const format = (val: number) =>
    new Intl.NumberFormat("id-ID").format(val);

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400">
        <p className="text-sm font-semibold">Keranjang kosong</p>
        <p className="text-xs">Scan / pilih produk dulu</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {cart.map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between bg-white border border-slate-200 rounded-xl p-3 shadow-sm hover:shadow-md transition-all"
        >
          {/* INFO PRODUK */}
          <div className="flex-1">
            <p className="font-bold text-sm text-slate-700">
              {item.name}
            </p>
            <p className="text-xs text-slate-400">
              Rp {format(item.price)} / item
            </p>
          </div>

          {/* QTY CONTROL */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => updateQty(item.id, -1)}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200"
            >
              <Minus size={14} />
            </button>

            <span className="w-6 text-center font-bold text-sm">
              {item.qty}
            </span>

            <button
              onClick={() => updateQty(item.id, 1)}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200"
            >
              <Plus size={14} />
            </button>
          </div>

          {/* TOTAL */}
          <div className="w-28 text-right">
            <p className="font-bold text-sm text-black">
              Rp {format(item.price * item.qty)}
            </p>
          </div>

          {/* DELETE */}
          <button
            onClick={() => removeItem(item.id)}
            className="ml-3 w-8 h-8 flex items-center justify-center rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default CartTable;