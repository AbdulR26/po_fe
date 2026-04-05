import React, { useState, useEffect, useRef } from 'react';
import { X, Plus, Upload, Camera, Trash2, CheckCircle2, ChevronDown, Package, Tag, Database, DollarSign } from 'lucide-react';
import axios from 'axios';
import Barcode from 'react-barcode';

const ProductModal = ({ isOpen, onClose, product, refreshData, categories }) => {
  const fileInputRef = useRef(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    id: null,
    name: '',
    category_id: '',
    sku: '',
    min_stock: 0,
    initial_stock: 0,
    image: '',
    prices: [{ price_type: 'Retail', amount: '', min_quantity: 1 }]
  });
  const formatDisplayPrice = (value) => {
    if (value === null || value === undefined || value === '') return '';
    let stringValue = value.toString().split('.')[0];
    stringValue = stringValue.replace(/\D/g, '');
    return stringValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };
  const parsePrice = (value) => {
    if (value === null || value === undefined || value === '') return 0;
    const cleanValue = value.toString().replace(/\./g, "");
    return cleanValue === "" ? 0 : parseInt(cleanValue, 10);
  };

  useEffect(() => {
    if (product) {
      setFormData({ 
        ...product,
        prices: product.prices?.length > 0 
          ? product.prices.map(p => ({
              id: p.id,
              price_type: p.price_type,
              amount: p.amount ? Math.floor(parseFloat(p.amount)) : 0, 
              min_quantity: p.min_quantity
            })) 
          : [{ price_type: 'Retail', amount: '', min_quantity: 1 }]
      });
      
      if (product.image) {
        const fullImageUrl = product.image.startsWith('data') 
          ? product.image 
          : `http://localhost:8000/storage/${product.image}`;
        setPreviewImage(fullImageUrl);
      }
    } else {
      // MODE TAMBAH BARU
      setFormData({
        id: null, name: '', category_id: '', sku: '', min_stock: 0, initial_stock: 0, image: '',
        prices: [{ price_type: 'Retail', amount: '', min_quantity: 1 }]
      });
      setPreviewImage(null);
    }
  }, [product, isOpen]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
        setFormData({ ...formData, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      setIsSubmitting(true);
      
      // Kirim data dengan ID harga yang lengkap agar updateOrCreate bekerja
      const response = await axios.post('http://localhost:8000/api/save-product', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.status === 'success') {
        onClose();
        if (refreshData) refreshData();
      }
    } catch (error) {
      console.error("Gagal simpan:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-6xl rounded-[3.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95">
        
        {/* HEADER */}
        <div className="px-12 py-8 flex justify-between items-center bg-white border-b border-slate-50">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <Package size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">{product ? 'Update Produk' : 'Tambah Produk'}</h2>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.2em]">Master Data ArsyPOS</p>
            </div>
          </div>
          <button onClick={onClose} className="p-4 hover:bg-slate-50 text-slate-300 hover:text-red-500 rounded-full transition-all">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto bg-slate-50/30 text-left">
          <div className="p-12 space-y-10">
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              
              {/* MEDIA & BARCODE */}
              <div className="space-y-6">
                <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-4">Foto Produk</label>
                  <div 
                    onClick={() => fileInputRef.current.click()}
                    className="relative group aspect-square rounded-[2.5rem] bg-slate-50 border-4 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer overflow-hidden hover:border-blue-400 transition-all"
                  >
                    {previewImage ? (
                      <img src={previewImage} className="w-full h-full object-cover" alt="Preview" />
                    ) : (
                      <div className="text-center">
                        <Upload className="mx-auto text-slate-300 mb-2" size={32} />
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Pilih Gambar</span>
                      </div>
                    )}
                  </div>
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageChange} />
                </div>

                {formData.sku && (
                  <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col items-center">
                    <Barcode value={formData.sku} width={1} height={40} fontSize={12} />
                    <span className="text-[10px] font-black text-slate-300 mt-2 uppercase">Barcode Ready</span>
                  </div>
                )}
              </div>

              {/* FORM DETAILS */}
              <div className="lg:col-span-2 space-y-8">
                {/* Info Dasar */}
                <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
                  <div className="flex items-center gap-3 mb-2">
                    <Tag size={18} className="text-blue-500" />
                    <h3 className="font-black text-slate-800 uppercase text-sm tracking-widest">Detail Barang</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <input 
                        type="text" required placeholder="Nama Produk"
                        className="w-full px-6 py-5 bg-slate-50 border-2 border-transparent rounded-2xl font-bold text-slate-700 focus:bg-white focus:border-blue-100 outline-none transition-all"
                        value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                      />
                    </div>
                    <div>
                      <input 
                        type="text" required placeholder="SKU / Barcode"
                        className="w-full px-6 py-5 bg-slate-50 border-2 border-transparent rounded-2xl font-bold text-slate-500 font-mono focus:bg-white focus:border-blue-100 outline-none uppercase"
                        value={formData.sku} onChange={(e) => setFormData({...formData, sku: e.target.value})}
                      />
                    </div>
                    <div className="relative">
                      <select 
                        required className="w-full px-6 py-5 bg-slate-50 border-2 border-transparent rounded-2xl font-bold text-slate-700 appearance-none focus:bg-white focus:border-blue-100 outline-none cursor-pointer"
                        value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})}
                      >
                        <option value="">Pilih Kategori</option>
                        {categories?.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                      </select>
                      <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={20} />
                    </div>
                  </div>
                </div>

                {/* Inventori */}
                <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
                  <div className="flex items-center gap-3 mb-2">
                    <Database size={18} className="text-emerald-500" />
                    <h3 className="font-black text-slate-800 uppercase text-sm tracking-widest">Stok Barang</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-red-400 ml-2 uppercase">Min. Stok</label>
                      <input 
                        type="number" className="w-full px-6 py-5 bg-red-50/30 rounded-2xl font-black text-red-500 outline-none focus:bg-white border-2 border-transparent"
                        value={formData.min_stock} onChange={(e) => setFormData({...formData, min_stock: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-emerald-500 ml-2 uppercase">Stok Awal</label>
                      <input 
                        type="number" disabled={!!product}
                        className="w-full px-6 py-5 bg-emerald-50/30 rounded-2xl font-black text-emerald-600 outline-none disabled:bg-slate-100 disabled:text-slate-400 border-2 border-transparent"
                        value={product ? formData.current_stock : formData.initial_stock} 
                        onChange={(e) => setFormData({...formData, initial_stock: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION HARGA */}
            <div className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-sm space-y-8">
               <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <DollarSign size={20} className="text-blue-600" />
                    <h3 className="font-black text-slate-800 uppercase text-sm tracking-widest">Pricing Strategy</h3>
                  </div>
                  <button 
                    type="button" onClick={() => setFormData({...formData, prices: [...formData.prices, { price_type: '', amount: '', min_quantity: 1 }]})}
                    className="bg-blue-50 text-blue-600 px-6 py-3 rounded-2xl font-black text-[10px] hover:bg-blue-600 hover:text-white transition-all uppercase tracking-widest"
                  >
                    + Level Harga
                  </button>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {formData.prices.map((price, index) => (
                    <div key={index} className="group flex gap-4 items-center bg-slate-50/50 p-6 rounded-[2.5rem] border border-transparent hover:border-blue-100 hover:bg-white transition-all">
                      <div className="flex-1 space-y-4">
                        <div className="flex gap-4">
                          <input 
                            type="text" placeholder="Tipe (Grosir/Ecer)"
                            className="flex-1 px-5 py-3 rounded-xl bg-white border border-slate-100 font-bold text-xs outline-none focus:border-blue-200"
                            value={price.price_type} onChange={(e) => {
                              const p = [...formData.prices]; p[index].price_type = e.target.value; setFormData({...formData, prices: p});
                            }}
                          />
                          <input 
                            type="number" placeholder="Qty"
                            className="w-20 px-5 py-3 rounded-xl bg-white border border-slate-100 font-bold text-xs outline-none text-center"
                            value={price.min_quantity} onChange={(e) => {
                              const p = [...formData.prices]; p[index].min_quantity = e.target.value; setFormData({...formData, prices: p});
                            }}
                          />
                        </div>
                        <div className="relative">
                          <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-blue-600 text-sm">Rp</span>
                          <input 
                            type="text" placeholder="0"
                            className="w-full pl-12 pr-6 py-4 rounded-2xl bg-white border border-slate-100 font-black text-lg text-blue-600 outline-none"
                            value={formatDisplayPrice(price.amount)} 
                            onChange={(e) => {
                              const p = [...formData.prices]; 
                              p[index].amount = parsePrice(e.target.value); // Simpan angka bersih di state
                              setFormData({...formData, prices: p});
                            }}
                          />
                        </div>
                      </div>
                      {index > 0 && (
                        <button 
                          type="button" onClick={() => setFormData({...formData, prices: formData.prices.filter((_, i) => i !== index)})}
                          className="p-3 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                        >
                          <Trash2 size={20} />
                        </button>
                      )}
                    </div>
                  ))}
               </div>
            </div>
          </div>
        </form>

        {/* FOOTER */}
        <div className="px-12 py-8 bg-white border-t border-slate-50 flex justify-end items-center gap-8">
          <button type="button" onClick={onClose} className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] hover:text-slate-600 transition-all">Batal</button>
          <button 
            onClick={handleSubmit} disabled={isSubmitting}
            className="px-14 py-6 bg-blue-600 text-white rounded-[2rem] font-black text-[10px] uppercase tracking-[0.3em] shadow-xl shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all flex items-center gap-4 disabled:bg-slate-300"
          >
            {isSubmitting ? 'Saving...' : <><CheckCircle2 size={20} /> Simpan Produk</>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;