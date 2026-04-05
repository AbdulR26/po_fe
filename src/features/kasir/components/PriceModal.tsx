import { motion, AnimatePresence } from "framer-motion";
import { Plus, X } from "lucide-react";

interface Price {
  price_type: string;
  amount: number;
}

interface Product {
  name: string;
  prices: Price[];
}

interface Props {
  product: Product | null;
  onSelect: (price: number) => void;
  onClose: () => void;
}

const PriceModal = ({ product, onSelect, onClose }: Props) => {
  const format = (val: number) =>
    new Intl.NumberFormat("id-ID").format(val);

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">

          {/* BACKDROP */}
          <motion.div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* MODAL */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 40 }}
            transition={{ duration: 0.2 }}
            className="relative w-[400px] max-w-full bg-white rounded-2xl shadow-2xl p-6 z-10"
          >
            {/* HEADER */}
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-black text-lg text-slate-800">
                {product.name}
              </h2>

              <button
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200"
              >
                <X size={16} />
              </button>
            </div>

            {/* LIST HARGA */}
            <div className="flex flex-col gap-3">
              {product.prices.map((p, i) => (
                <button
                  key={i}
                  onClick={() => onSelect(p.amount)}
                  className="flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-black hover:bg-slate-50 transition-all group"
                >
                  <div className="text-left">
                    <p className="text-xs uppercase font-bold text-slate-400 tracking-widest">
                      {p.price_type}
                    </p>
                    <p className="text-lg font-black text-black">
                      Rp {format(p.amount)}
                    </p>
                  </div>

                  <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-black text-white opacity-80 group-hover:opacity-100 transition">
                    <Plus size={18} />
                  </div>
                </button>
              ))}
            </div>

            {/* FOOTER */}
            <button
              onClick={onClose}
              className="mt-6 w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm font-bold text-slate-600 transition"
            >
              Batal
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default PriceModal;