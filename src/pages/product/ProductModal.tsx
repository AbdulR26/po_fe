import React, { useRef, useState, useEffect } from 'react';
import { 
  X, Upload, ChevronDown, Package, 
  CheckCircle2, History, ArrowUpRight, 
  ArrowDownLeft, Clock, ArrowRight, ScanBarcode, Zap
} from 'lucide-react';
import Barcode from 'react-barcode';
import { useProductForm } from '../../features/product/useProductForm';
import PriceSection from '../product/PriceSection';
import * as productApi from '../../features/product/productApi';

interface Category { id: number | string; name: string; }

interface Props {
  isOpen: boolean;
  onClose: () => void;
  product: any;
  onSave: (payload: any) => Promise<any>;
  categories: Category[];
}

const ProductModal: React.FC<Props> = ({ isOpen, onClose, product, onSave, categories }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // States
  const [activeTab, setActiveTab] = useState<'info' | 'history'>('info');
  const [stockHistory, setStockHistory] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const { 
    formData, 
    setFormData, 
    previewImage, 
    isSubmitting, 
    handleImageChange, 
    handleSubmit, 
    formatDisplayPrice, 
    parsePrice 
  } = useProductForm(product, isOpen, onClose, onSave);

  // Fungsi Fetch & Hitung Running Balance
  const fetchHistory = async () => {
    if (!product?.id) return;
    setIsLoadingHistory(true);
    try {
      const data = await productApi.getStockHistory(product.id);
      
      let currentRunningBalance = 0;
      const calculated = [...data].reverse().map((log) => {
        const before = currentRunningBalance;
        if (log.type === 'in') {
          currentRunningBalance += log.quantity;
        } else {
          currentRunningBalance -= log.quantity;
        }
        return { 
          ...log, 
          balance_before: before, 
          balance_after: currentRunningBalance 
        };
      });

      setStockHistory(calculated.reverse());
    } catch (error) {
      console.error("Gagal mengambil riwayat:", error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // Reset & Trigger Logic
  useEffect(() => {
    if (isOpen) {
      setActiveTab('info');
      setStockHistory([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (activeTab === 'history' && product?.id) {
      fetchHistory();
    }
  }, [activeTab, product]);

  if (!isOpen) return null;

  // Small helper component for input labels
  const InputLabel: React.FC<{ text: string }> = ({ text }) => (
    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 ml-1">
      {text}
    </label>
  );

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-md p-4 text-left transition-all duration-300">
      <div className="bg-slate-50 w-full max-w-7xl rounded-[4rem] shadow-2xl overflow-hidden flex flex-col max-h-[96vh] animate-in zoom-in-95 duration-300 border border-white">
        
        {/* --- HEADER --- */}
        <div className="px-14 pt-10 pb-2 bg-white/80 backdrop-blur-sm border-b border-slate-100/50 sticky top-0 z-10">
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-slate-900 rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-slate-900/20">
                {activeTab === 'info' ? <Package size={32} /> : <History size={32} />}
              </div>
              <div>
                <h2 className="text-3xl font-black text-slate-950 tracking-tighter">
                  {activeTab === 'info' ? (product ? 'Detail Produk' : 'Buat Produk Baru') : 'Kartu Stok'}
                </h2>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-slate-400 text-[11px] font-black uppercase tracking-[0.25em]">ArsyPOS Master</span>
                  {product && (
                     <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full font-bold text-xs">Aktif</span>
                  )}
                </div>
              </div>
            </div>
            <button 
              onClick={onClose} 
              className="p-3 bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-full transition-all group"
            >
              <X size={20} className="group-hover:rotate-90 transition-transform" />
            </button>
          </div>

          {/* Navigation Tabs - Modern Style */}
          {product && (
            <div className="flex gap-2 bg-slate-100 p-1.5 rounded-full max-w-xs mb-4">
              <button 
                onClick={() => setActiveTab('info')}
                className={`flex-1 flex items-center justify-center gap-2.5 px-6 py-3 rounded-full text-xs font-black uppercase tracking-wider transition-all ${
                  activeTab === 'info' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Package size={16} strokeWidth={activeTab === 'info' ? 3 : 2} />
                Informasi
              </button>
              <button 
                onClick={() => setActiveTab('history')}
                className={`flex-1 flex items-center justify-center gap-2.5 px-6 py-3 rounded-full text-xs font-black uppercase tracking-wider transition-all ${
                  activeTab === 'history' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <History size={16} strokeWidth={activeTab === 'history' ? 3 : 2}/>
                Riwayat
              </button>
            </div>
          )}
        </div>

        {/* --- CONTENT --- */}
        <div className="flex-1 overflow-y-auto bg-slate-50/50 p-14 pt-10">
          {activeTab === 'info' ? (
            /* TAB: FORM INPUT */
            <form id="productForm" onSubmit={handleSubmit} className="space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-500">
              <div className="grid grid-cols-1 lg:grid-cols-10 gap-12">
                
                {/* --- Left Panel: Media & Essential --- */}
                <div className="lg:col-span-4 space-y-8">
                  {/* Image Upload Card */}
                  <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm">
                    <InputLabel text="Media Produk" />
                    <div 
                      onClick={() => fileInputRef.current?.click()} 
                      className="relative aspect-square rounded-[2.5rem] bg-slate-50 border-4 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer overflow-hidden hover:border-blue-400 hover:bg-blue-50/50 transition-all group"
                    >
                      {previewImage ? (
                        <>
                          <img src={previewImage} className="w-full h-full object-cover" alt="Preview" />
                          <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <Upload className="text-white" size={32} />
                          </div>
                        </>
                      ) : (
                        <div className="text-center p-6 space-y-3">
                          <Upload className="text-slate-300 mx-auto" size={40} strokeWidth={1.5} />
                          <p className="text-xs font-bold text-slate-400">Click atau Drop gambar untuk upload</p>
                        </div>
                      )}
                    </div>
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageChange(e.target.files?.[0])} />
                  </div>

                  {/* SKU/Barcode Card */}
                  <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
                    <div>
                        <InputLabel text="Barcode / SKU" />
                        <div className="relative">
                            <ScanBarcode className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input 
                                className="w-full pl-16 pr-6 py-5 bg-slate-100/70 rounded-2xl font-black text-slate-700 font-mono outline-none uppercase focus:bg-white focus:ring-4 focus:ring-blue-100 border-2 border-transparent transition-all" 
                                placeholder="Scan atau Ketik SKU" 
                                value={formData.sku} 
                                onChange={e => setFormData({...formData, sku: e.target.value})} 
                                required 
                            />
                        </div>
                    </div>
                    {formData.sku && (
                      <div className="flex flex-col items-center p-6 bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden">
                        <Barcode value={formData.sku} width={1} height={50} fontSize={12} background="#f8fafc" />
                      </div>
                    )}
                  </div>
                </div>

                {/* --- Right Panel: Details --- */}
                <div className="lg:col-span-6 space-y-10">
                  <div className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-sm space-y-8 relative overflow-hidden">
                    <Zap className="absolute right-10 top-10 text-slate-100" size={100} strokeWidth={1} />
                    
                    <div className="relative space-y-6">
                        {/* Nama Produk */}
                        <div>
                            <InputLabel text="Nama Lengkap Produk" />
                            <input className="w-full px-8 py-6 bg-slate-100 rounded-3xl font-bold text-slate-900 text-lg outline-none focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all border-2 border-transparent" placeholder="Contoh: Kopi Susu Gula Aren Premium" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                        </div>

                        {/* Kategori */}
                        <div className="relative">
                           <InputLabel text="Kategori Utama" />
                           <div className="relative">
                                <select className="w-full px-8 py-5 bg-slate-100 rounded-2xl font-bold text-slate-700 appearance-none outline-none focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all border-2 border-transparent" value={formData.category_id} onChange={e => setFormData({...formData, category_id: e.target.value})} required>
                                    <option value="">Pilih Kategori</option>
                                    {categories?.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                                </select>
                                <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={22} />
                           </div>
                        </div>
                    </div>
                  </div>

                  {/* Stock Management */}
                  <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-8">
                    <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
                        <Layers size={20} className="text-slate-400" />
                        <h4 className="font-black text-slate-800 uppercase text-sm tracking-widest">Manajemen Stok</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-8">
                      <div>
                        <InputLabel text="Minimum Stok (Warning)" />
                        <input type="number" className="w-full px-8 py-5 bg-red-50 text-red-600 rounded-2xl font-black text-lg outline-none focus:ring-4 focus:ring-red-100 border border-red-100/50" placeholder="0" value={formData.min_stock} onChange={e => setFormData({...formData, min_stock: parseInt(e.target.value) || 0})} />
                        <p className="text-[10px] text-red-400 mt-2 ml-1 font-medium">* System akan memberi notifikasi jika stok dibawah angka ini.</p>
                      </div>
                      
                      <div>
                        <InputLabel text={product ? "Stok Saat Ini" : "Stok Awal"} />
                        <input 
                            type="number" 
                            className="w-full px-8 py-5 bg-emerald-50 text-emerald-700 rounded-2xl font-black text-lg outline-none disabled:bg-slate-100 disabled:text-slate-500 border border-emerald-100/50" 
                            placeholder="0" 
                            disabled={!!product} 
                            value={product ? formData.current_stock : formData.initial_stock} 
                            onChange={e => setFormData({...formData, initial_stock: parseInt(e.target.value) || 0})} 
                        />
                        {!product && (
                           <p className="text-[10px] text-emerald-500/80 mt-2 ml-1 font-medium">* Hanya bisa diisi saat pembuatan produk baru.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Price Strategy Section - Integrated */}
              <div className="mt-12 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-150">
                 <PriceSection formData={formData} setFormData={setFormData} formatPrice={formatDisplayPrice} parsePrice={parsePrice} />
              </div>
            </form>
          ) : (
            /* TAB: RIWAYAT STOK (TABEL MODERN) */
            <div className="animate-in fade-in slide-in-from-right-8 duration-500">
              <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden p-4">
                {isLoadingHistory ? (
                  <div className="py-32 flex flex-col items-center justify-center gap-6">
                    <div className="w-14 h-14 border-[6px] border-blue-600 border-t-transparent rounded-full animate-spin shadow-lg"></div>
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">Memuat Data...</p>
                  </div>
                ) : stockHistory.length === 0 ? (
                  <div className="py-32 flex flex-col items-center justify-center text-center bg-slate-50 rounded-2xl">
                    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-inner mb-6 border border-slate-100">
                        <Clock size={36} className="text-slate-200" strokeWidth={1.5} />
                    </div>
                    <p className="text-slate-500 text-sm font-black uppercase tracking-widest">Belum Ada Perubahan Stok</p>
                    <p className="text-slate-400 text-xs mt-1">Transaksi atau penyesuaian stok akan muncul di sini.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-separate border-spacing-y-2">
                        <thead className="">
                        <tr>
                            <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Waktu</th>
                            <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tipe</th>
                            <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Mutasi</th>
                            <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Saldo</th>
                            <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Ref / Catatan</th>
                        </tr>
                        </thead>
                        <tbody className="space-y-2">
                        {stockHistory.map((log) => (
                            <tr key={log.id} className="bg-white hover:bg-slate-50 transition-all group rounded-xl">
                            <td className="px-6 py-5 text-xs font-bold text-slate-600 rounded-l-2xl border-y border-l border-slate-50">
                                {new Date(log.created_at).toLocaleString('id-ID', { dateStyle: 'medium'})}
                                <div className="text-[10px] text-slate-400 font-medium mt-0.5">
                                    {new Date(log.created_at).toLocaleString('id-ID', { timeStyle: 'short'})}
                                </div>
                            </td>
                            <td className="px-6 py-5 border-y border-slate-50">
                                <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full font-bold text-[10px] uppercase tracking-wider ${
                                log.type === 'in' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                                }`}>
                                {log.type === 'in' ? <ArrowUpRight size={13} strokeWidth={3} /> : <ArrowDownLeft size={13} strokeWidth={3} />}
                                {log.type === 'in' ? 'Masuk' : 'Keluar'}
                                </span>
                            </td>
                            <td className={`px-6 py-5 text-center font-black text-lg border-y border-slate-50 ${log.type === 'in' ? 'text-emerald-600' : 'text-red-600'}`}>
                                {log.type === 'in' ? '+' : '-'}{log.quantity}
                            </td>
                            <td className="px-6 py-5 border-y border-slate-50">
                                <div className="flex items-center justify-center gap-3">
                                    <span className="text-xs font-bold text-slate-400">{log.balance_before}</span>
                                    <ArrowRight size={12} className="text-slate-300" />
                                    <span className="text-sm font-black text-blue-600 bg-blue-50 px-3.5 py-1.5 rounded-lg border border-blue-100 shadow-inner">
                                    {log.balance_after}
                                    </span>
                                </div>
                            </td>
                            <td className="px-6 py-5 rounded-r-2xl border-y border-r border-slate-50 space-y-1">
                                <div className="text-[10px] font-mono bg-slate-100 group-hover:bg-slate-200/70 px-2 py-1 rounded inline-block text-slate-500 font-bold">
                                    {log.reference_id || 'N/A'}
                                </div>
                                <div className="text-xs text-slate-500 font-medium truncate max-w-xs" title={log.notes}>
                                    {log.notes || '—'}
                                </div>
                            </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* --- FOOTER --- */}
        <div className="px-14 py-8 bg-white border-t border-slate-100/50 flex justify-end items-center gap-6 sticky bottom-0">
          <button 
            type="button" 
            onClick={onClose} 
            className="px-8 py-4 text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] hover:text-slate-700 transition-colors"
          >
            Batal
          </button>
          
          {activeTab === 'info' && (
            <button 
              form="productForm" 
              type="submit" 
              disabled={isSubmitting} 
              className="px-12 py-5 bg-slate-900 text-white rounded-3xl font-black text-[11px] uppercase tracking-[0.3em] shadow-xl shadow-slate-900/10 hover:bg-blue-600 disabled:bg-slate-200 disabled:text-slate-400 transition-all flex items-center gap-3 active:scale-95"
            >
              {isSubmitting ? (
                 <>
                   <div className="w-4 h-4 border-2 border-slate-400 border-t-white rounded-full animate-spin"></div>
                   Menyimpan...
                 </>
              ) : (
                 <>
                   <CheckCircle2 size={18} /> {product ? 'Update Data' : 'Simpan Produk'}
                 </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// Re-using the same icons as the original, but adding standard Lucide imports
const Layers: React.FC<any> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
)

export default ProductModal;