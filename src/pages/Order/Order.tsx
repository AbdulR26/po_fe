import React from "react";
import { 
  Search, FileText, CheckCircle2, Clock, AlertCircle, 
  ChevronLeft, ChevronRight, Plus, ArrowRight 
} from "lucide-react";
import { useOrder } from "../../features/order/useOrder";

export default function OrderComponent() {
  const { 
    orderData, 
    loading, 
    search, 
    handleSearch, 
    handlePagination 
  } = useOrder();
  const pagination = orderData?.orders;
  const summary = orderData?.summary;

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 lg:p-10 font-sans text-slate-900"> 
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        {[
          { label: "Total Revenue", value: `Rp ${summary?.total_revenue.toLocaleString('id-ID') || '0'}`, icon: <FileText />, color: "blue" },
          { label: "Total Invoices", value: summary?.total_invoices || "0", icon: <CheckCircle2 />, color: "emerald" },
          { label: "Current Page", value: pagination?.current_page || "1", icon: <Clock />, color: "amber" },
          { label: "Total Data", value: pagination?.total || "0", icon: <AlertCircle />, color: "red" },
        ].map((stat, i) => (
          <div key={i} className="group bg-white p-7 rounded-[2.5rem] border border-slate-200/50 shadow-sm transition-all relative overflow-hidden">
            <div className="relative z-10 flex flex-col gap-4">
              <div className={`w-12 h-12 rounded-2xl bg-${stat.color}-50 text-${stat.color}-600 flex items-center justify-center`}>
                {React.cloneElement(stat.icon as React.ReactElement, { size: 24, strokeWidth: 2.5 })}
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{stat.label}</p>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">{stat.value}</h3>
              </div>
            </div>
            <div className={`absolute -right-4 -bottom-4 w-24 h-24 bg-${stat.color}-50/50 rounded-full blur-3xl`} />
          </div>
        ))}
      </div>
      <div className="bg-white/70 backdrop-blur-md p-4 rounded-[2.5rem] border border-white shadow-xl mb-8 flex flex-col lg:flex-row gap-4 items-center sticky top-6 z-20">
        <div className="relative flex-1 w-full group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Search by order number..." 
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-16 pr-6 py-4 bg-slate-100/50 rounded-2xl outline-none focus:bg-white border-2 border-transparent focus:border-blue-500/10 text-sm font-bold transition-all"
          />
        </div>
      </div>
      <div className="bg-white rounded-[3rem] border border-slate-200/50 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Transaction</th>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">User / Kasir</th>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Amount</th>
                <th className="px-10 py-6"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan={5} className="text-center py-20 font-black text-slate-300 tracking-[0.3em] animate-pulse">LOADING_DATA...</td></tr>
              ) : pagination?.data.map((order) => (
                <tr key={order.id} className="hover:bg-blue-50/30 transition-all group cursor-pointer">
                  <td className="px-10 py-6">
                    <span className="font-mono text-[11px] font-black text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg">
                      #{order.order_number || order.id}
                    </span>
                  </td>
                  <td className="px-6 py-6 text-sm font-black text-slate-800">
                    {order.user?.name || 'Unknown'}
                    <div className="text-[10px] text-slate-400 font-bold mt-1">
                      {new Date(order.created_at).toLocaleDateString('id-ID')}
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <div className={`w-fit px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                      order.status?.status_name === 'Lunas' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-amber-50 border-amber-100 text-amber-600'
                    }`}>
                      {order.status?.status_name || 'Unknown'}
                    </div>
                  </td>
                <td className="px-6 py-6 text-right font-black text-slate-900 text-lg tracking-tighter">
                  {new Intl.NumberFormat("id-ID", {
                    style: "currency",
                    currency: "IDR",
                    minimumFractionDigits: 0,
                  }).format(order.total_price || 0)}
                </td>
                  <td className="px-10 py-6 text-right">
                    <button className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-300 rounded-xl group-hover:bg-slate-900 group-hover:text-white transition-all shadow-sm">
                      <ArrowRight size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* --- 4. PAGINATION FOOTER --- */}
        <div className="px-10 py-8 bg-white border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${loading ? 'bg-amber-500 animate-bounce' : 'bg-blue-500 animate-pulse'}`} />
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">
              Showing <span className="text-slate-900">{pagination?.from || 0} - {pagination?.to || 0}</span> of {pagination?.total || 0}
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
                disabled={!pagination?.prev_page_url}
                onClick={() => handlePagination(pagination?.prev_page_url || null)}
                className="w-11 h-11 flex items-center justify-center bg-slate-50 rounded-2xl text-slate-400 hover:text-blue-600 transition-all disabled:opacity-30"
            >
              <ChevronLeft size={20} />
            </button>

            {pagination?.links.filter(link => !isNaN(Number(link.label))).map((link, idx) => (
              <button 
                key={idx}
                onClick={() => handlePagination(link.url)}
                className={`w-11 h-11 rounded-2xl text-xs font-black transition-all ${
                  link.active ? 'bg-slate-900 text-white shadow-xl scale-110' : 'text-slate-400 hover:bg-slate-50'
                }`}
              >
                {link.label}
              </button>
            ))}

            <button 
                disabled={!pagination?.next_page_url}
                onClick={() => handlePagination(pagination?.next_page_url || null)}
                className="w-11 h-11 flex items-center justify-center bg-slate-50 rounded-2xl text-slate-400 hover:text-blue-600 transition-all disabled:opacity-30"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}