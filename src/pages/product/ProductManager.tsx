import React, { useState, useMemo } from "react";
import { 
  Plus, Edit, Trash2, Package, Search, 
  AlertCircle, ShoppingBag 
} from "lucide-react";
import Swal from "sweetalert2";

// Import komponen & hooks internal Anda
import ProductModal from "./ProductModal";
import { useProductList } from "../../features/product/useProduct"; // Pastikan path benar
import type { Product } from "../../features/product/types";
import { getStorageUrl } from "../../api/axios";

export default function ProductManager() {
  // 1. TAMBAHKAN 'categories' DAN 'save' DARI HOOK
  const { products, categories, loading, refetch, remove, save } = useProductList();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // HANDLERS
  const handleOpenAdd = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: "Hapus Produk?",
      text: "Data yang dihapus tidak dapat dikembalikan!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#4f46e5",
      cancelButtonColor: "#ef4444",
      confirmButtonText: "Ya, Hapus!",
      cancelButtonText: "Batal",
      reverseButtons: true,
      customClass: {
        popup: 'rounded-[2rem]',
        confirmButton: 'rounded-2xl px-6 py-3',
        cancelButton: 'rounded-2xl px-6 py-3'
      }
    });

    if (result.isConfirmed) {
      try {
        await remove(id);
        // refetch() biasanya sudah ada di dalam fungsi remove di useProductList
        // tapi memanggilnya di sini juga tidak masalah sebagai backup
        Swal.fire({
          title: "Terhapus!",
          icon: "success",
          timer: 1000,
          showConfirmButton: false,
        });
      } catch (error) {
        Swal.fire("Gagal!", "Terjadi kesalahan.", "error");
      }
    }
  };

  // SEARCH OPTIMIZATION
  const filteredProducts = useMemo(() => {
    return products.filter((p) =>
      p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [products, searchTerm]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Katalog Produk</h2>
          <p className="text-slate-400 text-sm flex items-center gap-2 mt-1">
            <ShoppingBag size={14} className="text-indigo-500" /> 
            Total <span className="font-bold text-slate-700">{products.length}</span> produk
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-2xl transition-all shadow-xl shadow-indigo-100 active:scale-95"
        >
          <Plus size={20} strokeWidth={3} />
          <span className="font-black text-xs uppercase tracking-widest">Tambah Produk</span>
        </button>
      </div>

      {/* SEARCH CARD */}
      <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
          <input
            type="text"
            placeholder="Cari nama produk atau SKU..."
            className="w-full pl-12 pr-6 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-100 focus:bg-white rounded-2xl outline-none transition-all text-sm font-bold text-slate-600"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* TABLE SECTION */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="py-32 flex flex-col items-center justify-center text-slate-300 gap-4">
            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-black uppercase tracking-widest">Syncing Database...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-32 flex flex-col items-center justify-center text-center">
            <Package size={64} className="text-slate-100 mb-4" />
            <p className="text-lg font-black text-slate-800">Kosong</p>
            <p className="text-sm text-slate-400">Tidak ada produk yang ditemukan.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-50">
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Info Produk</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">SKU</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Stok</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Harga Jual</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="group hover:bg-slate-50/50 transition-all">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-5">
                        <div className="w-16 h-16 bg-slate-100 rounded-[1.5rem] overflow-hidden flex-shrink-0 border border-slate-200">
                          {product.image ? (
                            <img 
                              src={getStorageUrl(product.image)} 
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                              alt={product.name}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-300">
                              <Package size={24} />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-black text-slate-800 text-base mb-1">{product.name}</p>
                          <span className="px-3 py-1 bg-indigo-50 text-[10px] font-black text-indigo-500 rounded-lg uppercase tracking-wider border border-indigo-100/50">
                            {product.category?.name || "Uncategorized"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="px-8 py-5 text-center">
                      <span className="text-xs font-mono font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-lg">
                        {product.sku || "—"}
                      </span>
                    </td>

                    <td className="px-8 py-5">
                       <div className="flex flex-col gap-1.5">
                            <span className={`text-sm font-black ${
                            product.current_stock <= product.min_stock ? "text-red-500" : "text-emerald-500"
                            }`}>
                            {product.current_stock} <small className="text-[10px] opacity-50 uppercase">Unit</small>
                            </span>
                            <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div 
                                    className={`h-full rounded-full ${product.current_stock <= product.min_stock ? 'bg-red-500' : 'bg-emerald-500'}`}
                                    style={{ width: `${Math.min((product.current_stock / (product.min_stock || 1)) * 50, 100)}%` }}
                                ></div>
                            </div>
                        </div>
                    </td>

                    <td className="px-8 py-5">
                      <div className="text-sm font-black text-slate-700">
                        <span className="text-indigo-500 mr-1">Rp</span>
                        {Number(product.prices?.[0]?.amount || 0).toLocaleString('id-ID')}
                      </div>
                    </td>

                    <td className="px-8 py-5">
                      <div className="flex items-center justify-center gap-3">
                        <button 
                          onClick={() => handleOpenEdit(product)}
                          className="p-3 text-slate-300 hover:text-indigo-600 hover:bg-white rounded-2xl transition-all border border-transparent hover:border-slate-100 shadow-sm shadow-transparent hover:shadow-indigo-50"
                        >
                          <Edit size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(product.id)}
                          className="p-3 text-slate-300 hover:text-red-500 hover:bg-white rounded-2xl transition-all border border-transparent hover:border-slate-100"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL COMPONENT */}
      {isModalOpen && (
        <ProductModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedProduct(null);
          }}
          product={selectedProduct}
          // 3. SEKARANG VARIABLE INI SUDAH TERDEFINISI DARI DESTRUCTURING DI ATAS
          categories={categories} 
          onSave={save} 
        />
      )}
    </div>
  );
}