import React from 'react';
import { DollarSign, Trash2 } from 'lucide-react';
import type { ProductFormData } from '../../features/product/useProductForm';

interface PriceProps {
  formData: ProductFormData;
  setFormData: React.Dispatch<React.SetStateAction<ProductFormData>>;
  formatPrice: (v: any) => string;
  parsePrice: (v: string) => number;
}

const PriceSection: React.FC<PriceProps> = ({ formData, setFormData, formatPrice, parsePrice }) => {
  const updatePrice = (index: number, field: string, value: any) => {
    const newPrices = [...formData.prices];
    (newPrices[index] as any)[field] = value;
    setFormData({ ...formData, prices: newPrices });
  };

  return (
    <div className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-sm space-y-8">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <DollarSign size={20} className="text-blue-600" />
          <h3 className="font-black text-slate-800 uppercase text-sm tracking-widest">Pricing Strategy</h3>
        </div>
        <button type="button" 
          onClick={() => setFormData({...formData, prices: [...formData.prices, { price_type: '', amount: '', min_quantity: 1 }]})}
          className="bg-blue-50 text-blue-600 px-6 py-3 rounded-2xl font-black text-[10px] hover:bg-blue-600 hover:text-white transition-all uppercase tracking-widest"
        >+ Level Harga</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {formData.prices.map((price, index) => (
          <div key={index} className="flex gap-4 items-center bg-slate-50/50 p-6 rounded-[2.5rem] border border-transparent hover:bg-white hover:border-blue-100 transition-all">
            <div className="flex-1 space-y-4">
              <div className="flex gap-4">
                <input type="text" placeholder="Tipe" className="flex-1 px-5 py-3 rounded-xl bg-white border border-slate-100 font-bold text-xs outline-none"
                  value={price.price_type} onChange={e => updatePrice(index, 'price_type', e.target.value)} />
                <input type="number" className="w-20 px-5 py-3 rounded-xl bg-white border border-slate-100 font-bold text-xs text-center"
                  value={price.min_quantity} onChange={e => updatePrice(index, 'min_quantity', parseInt(e.target.value) || 1)} />
              </div>
              <div className="relative">
                <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-blue-600 text-sm">Rp</span>
                <input type="text" className="w-full pl-12 pr-6 py-4 rounded-2xl bg-white border border-slate-100 font-black text-lg text-blue-600 outline-none"
                  value={formatPrice(price.amount)} onChange={e => updatePrice(index, 'amount', parsePrice(e.target.value))} />
              </div>
            </div>
            {index > 0 && (
              <button type="button" onClick={() => setFormData({...formData, prices: formData.prices.filter((_, i) => i !== index)})}
                className="p-3 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"><Trash2 size={20} /></button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default PriceSection;