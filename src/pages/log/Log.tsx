import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Activity, ShieldCheck, ShieldAlert, 
  Clock, Monitor, User as UserIcon, RefreshCw, 
  ChevronLeft, ChevronRight, Cpu, Database, 
  ChevronDown, ChevronUp, Code, Terminal, Layers, 
  Globe, Zap, Hash, Fingerprint, Box
} from 'lucide-react';
import api from "../../api/axios";

export default function ActivityLog() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const fetchLogs = async (page = 1) => {
    setLoading(true);
    try {
      const response = await api.get(`/logs?page=${page}&search=${search}`);
      const { data, current_page, last_page, total } = response.data.data;
      setLogs(data);
      setCurrentPage(current_page);
      setLastPage(last_page);
      setTotalRecords(total);
    } catch (error) { console.error(error); } 
    finally { setLoading(false); }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => fetchLogs(1), 500);
    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const getMethodStyle = (method: string) => {
    switch (method?.toUpperCase()) {
      case 'POST': return 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-blue-100';
      case 'GET': return 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-100';
      case 'PUT': return 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-amber-100';
      case 'DELETE': return 'bg-gradient-to-br from-rose-500 to-red-700 text-white shadow-rose-100';
      default: return 'bg-slate-800 text-white';
    }
  };

  const renderJson = (jsonString: string) => {
    if (!jsonString) return null;
    try {
      const obj = typeof jsonString === 'string' ? JSON.parse(jsonString) : jsonString;
      return JSON.stringify(obj, null, 2);
    } catch (e) { return jsonString; }
  };

  return (
    <div className="p-8 space-y-8 bg-[#F1F5F9] min-h-screen font-sans text-slate-900">
      
      {/* 1. ADVANCED HEADER */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
        <div className="relative">
          <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500 blur-xl opacity-20 animate-pulse"></div>
              <div className="relative w-14 h-14 bg-black rounded-2xl flex items-center justify-center text-white shadow-2xl rotate-3">
                <Terminal size={28} />
              </div>
            </div>
            <div>
              <h1 className="text-5xl font-black tracking-tighter uppercase italic leading-none bg-clip-text text-transparent bg-gradient-to-r from-black via-slate-700 to-slate-500">
                Audit Trail
              </h1>
              <div className="flex items-center gap-2 mt-2">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500"></span>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                  Real-time System Monitoring • {totalRecords} Records
                </p>
              </div>
            </div>
          </motion.div>
        </div>
        
        <div className="flex flex-wrap gap-3">
           <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
              <input 
                type="text" placeholder="Trace Actor, Event, or Endpoint..." 
                className="w-80 pl-12 pr-4 py-4 bg-white/80 backdrop-blur-md border border-white rounded-2xl text-[11px] font-black outline-none focus:ring-4 focus:ring-blue-100 transition-all shadow-sm placeholder:text-slate-300"
                value={search} onChange={(e) => setSearch(e.target.value)}
              />
           </div>
           <button onClick={() => fetchLogs(1)} className="group relative p-4 bg-white rounded-2xl border border-white shadow-sm hover:shadow-xl transition-all">
              <RefreshCw size={20} className={`${loading ? "animate-spin" : "group-hover:rotate-180 transition-transform duration-700"}`} />
           </button>
        </div>
      </div>

      {/* 2. STATS OVERVIEW (Visual Detail) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Latency', val: 'Avg 240ms', icon: <Zap size={16}/>, color: 'text-blue-600' },
          { label: 'Success Rate', val: '99.2%', icon: <ShieldCheck size={16}/>, color: 'text-emerald-600' },
          { label: 'Security Alert', val: '0 Flagged', icon: <ShieldAlert size={16}/>, color: 'text-rose-600' },
          { label: 'Database', val: 'Syncing', icon: <Database size={16}/>, color: 'text-amber-600' },
        ].map((s, i) => (
          <div key={i} className="bg-white/50 backdrop-blur-sm p-4 rounded-2xl border border-white flex items-center gap-4 shadow-sm">
            <div className={`p-3 rounded-xl bg-white shadow-sm ${s.color}`}>{s.icon}</div>
            <div>
              <p className="text-[8px] font-black uppercase text-slate-400 leading-none mb-1">{s.label}</p>
              <p className="text-xs font-black tracking-tight">{s.val}</p>
            </div>
          </div>
        ))}
      </div>

      {/* 3. MODERN LOG STREAM */}
      <div className="space-y-4">
        {logs.map((log, index) => (
          <motion.div 
            key={log.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`group relative flex flex-col transition-all duration-500 ${
              expandedId === log.id 
              ? 'bg-white shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] rounded-[2.5rem] z-10' 
              : 'bg-white/70 hover:bg-white rounded-[1.5rem] hover:shadow-2xl hover:shadow-slate-200/50'
            }`}
          >
            {/* ROW HEADER */}
            <div 
              className="flex items-center p-5 cursor-pointer gap-6"
              onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}
            >
              <div className="flex items-center gap-4 w-48 shrink-0">
                 <div className={`w-12 h-8 rounded-xl flex items-center justify-center text-[10px] font-black shadow-lg ${getMethodStyle(log.method)}`}>
                    {log.method || 'EVT'}
                 </div>
                 <div className="h-8 w-[1px] bg-slate-100 hidden md:block"></div>
                 <span className={`hidden md:block text-[9px] font-black tracking-[0.2em] px-3 py-1.5 rounded-full border shadow-sm ${
                   log.severity === 'error' ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-slate-50 text-slate-500 border-slate-100'
                 }`}>
                    {log.severity || 'INFO'}
                 </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                    <span className="text-[10px] font-black text-blue-600 uppercase italic px-2 py-0.5 bg-blue-50 rounded-md">#{log.event}</span>
                    <span className="text-[10px] font-bold text-slate-300 font-mono tracking-tighter truncate">{log.batch_id}</span>
                </div>
                <p className="text-sm font-black text-slate-800 tracking-tighter flex items-center gap-2">
                   <Globe size={14} className="text-slate-300"/> {log.url || '/'}
                </p>
              </div>

              <div className="hidden xl:flex items-center gap-8 text-slate-400 shrink-0 mr-4">
                <div className="flex flex-col items-end">
                  <p className="text-[8px] font-black uppercase text-slate-300 mb-1">Duration</p>
                  <div className="flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${log.response_time_ms > 500 ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`}></div>
                    <p className="text-xs font-black text-black">{log.response_time_ms}ms</p>
                  </div>
                </div>
                <div className="text-right border-l border-slate-100 pl-8">
                  <p className="text-[8px] font-black uppercase text-slate-300 mb-1">Executor</p>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 font-black text-[10px]">
                        {log.user?.name?.charAt(0) || 'S'}
                    </div>
                    <p className="text-[11px] font-black text-black uppercase">{log.user?.name || 'SYSTEM'}</p>
                  </div>
                </div>
              </div>

              <div className={`p-2 rounded-full transition-colors ${expandedId === log.id ? 'bg-black text-white' : 'bg-slate-50 text-slate-300'}`}>
                {expandedId === log.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </div>
            </div>

            {/* EXPANDED CONTENT */}
            <AnimatePresence>
              {expandedId === log.id && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-8 pb-8 space-y-8">
                    {/* INFO TILES */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { label: 'IP Address', val: log.ip_address, icon: <Globe size={12}/> },
                            { label: 'Platform', val: log.platform || 'N/A', icon: <Cpu size={12}/> },
                            { label: 'Guard', val: log.guard || 'web', icon: <Fingerprint size={12}/> },
                            { label: 'Time', val: log.logged_at, icon: <Clock size={12}/> },
                        ].map((item, i) => (
                            <div key={i} className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                <p className="text-[8px] font-black text-slate-400 uppercase mb-1 flex items-center gap-1">{item.icon} {item.label}</p>
                                <p className="text-[10px] font-black text-slate-700 break-all leading-none">{item.val}</p>
                            </div>
                        ))}
                    </div>

                    {/* DATA SECTIONS */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      {/* PAYLOAD */}
                      <div className="lg:col-span-5 space-y-4">
                        <div className="flex items-center justify-between">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-800 flex items-center gap-2 px-1">
                                <Code size={16} className="text-blue-500" /> Request Details
                            </h4>
                            <span className="text-[9px] font-black text-slate-300 font-mono">APP_VERSION: 2.0.4</span>
                        </div>
                        <div className="relative group/code">
                            <div className="absolute top-4 right-4 text-[8px] font-black text-slate-600 bg-white/10 px-2 py-1 rounded backdrop-blur-md uppercase">JSON</div>
                            <pre className="p-6 bg-[#1E293B] text-blue-300 rounded-[2rem] text-[11px] font-mono overflow-x-auto shadow-2xl border border-slate-800 leading-relaxed custom-scrollbar max-h-80">
                                {renderJson(log.request_payload) || '// Empty Payload'}
                            </pre>
                        </div>
                      </div>

                      {/* MUTATION VIEW (Before vs After) */}
                      <div className="lg:col-span-7 space-y-4">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-800 flex items-center gap-2 px-1">
                           <Box size={16} className="text-amber-500" /> State Mutation History
                        </h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
                           {/* BEFORE */}
                           <div className="flex flex-col">
                              <div className="bg-rose-500/10 text-rose-600 p-3 rounded-t-2xl border-x border-t border-rose-100 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                                <span className="text-[9px] font-black uppercase">Previous State</span>
                              </div>
                              <pre className="flex-1 p-5 bg-white text-rose-600/70 rounded-b-2xl text-[11px] font-mono border border-rose-100 overflow-x-auto shadow-sm custom-scrollbar">
                                {renderJson(log.old_values) || '// Initial Record'}
                              </pre>
                           </div>

                           {/* AFTER */}
                           <div className="flex flex-col">
                              <div className="bg-emerald-500/10 text-emerald-600 p-3 rounded-t-2xl border-x border-t border-emerald-100 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                <span className="text-[9px] font-black uppercase">Current State</span>
                              </div>
                              <pre className="flex-1 p-5 bg-white text-emerald-600 rounded-b-2xl text-[11px] font-mono border border-emerald-100 overflow-x-auto shadow-sm custom-scrollbar">
                                {renderJson(log.new_values) || '// No Changes'}
                              </pre>
                           </div>
                        </div>
                      </div>
                    </div>

                    {/* USER AGENT FOOTER */}
                    <div className="bg-slate-900 rounded-2xl p-4 flex items-center gap-4 border border-slate-800">
                        <div className="bg-white/10 p-2 rounded-lg text-white"><Monitor size={16}/></div>
                        <div className="min-w-0">
                            <p className="text-[8px] font-black text-slate-500 uppercase leading-none mb-1">User Agent String</p>
                            <p className="text-[10px] font-medium text-slate-400 truncate italic">{log.user_agent}</p>
                        </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      {/* 4. FUTURISTIC PAGINATION */}
      <div className="flex items-center justify-between mt-10">
        <div className="bg-white px-6 py-3 rounded-2xl border border-white shadow-sm flex items-center gap-8">
            <div className="text-center">
                <p className="text-[8px] font-black text-slate-300 uppercase leading-none mb-1">Page</p>
                <p className="text-xs font-black">{currentPage} / {lastPage}</p>
            </div>
            <div className="h-8 w-[1px] bg-slate-100"></div>
            <div className="text-center">
                <p className="text-[8px] font-black text-slate-300 uppercase leading-none mb-1">Total</p>
                <p className="text-xs font-black">{totalRecords}</p>
            </div>
        </div>
        
        <div className="flex gap-2">
          <button 
            disabled={currentPage === 1 || loading}
            onClick={() => fetchLogs(currentPage - 1)}
            className="w-12 h-12 bg-white hover:bg-black hover:text-white flex items-center justify-center rounded-2xl transition-all shadow-sm border border-white disabled:opacity-20"
          >
            <ChevronLeft size={20} />
          </button>
          <button 
            disabled={currentPage === lastPage || loading}
            onClick={() => fetchLogs(currentPage + 1)}
            className="w-12 h-12 bg-white hover:bg-black hover:text-white flex items-center justify-center rounded-2xl transition-all shadow-sm border border-white disabled:opacity-20"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <style>{`
        * { font-family: 'Inter', sans-serif; letter-spacing: -0.03em; }
        .custom-scrollbar::-webkit-scrollbar { height: 4px; width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.15); border-radius: 10px; }
        pre { white-space: pre-wrap; word-wrap: break-word; }
      `}</style>
    </div>
  );
}