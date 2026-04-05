import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserPlus, Search, ShieldCheck, UserCircle2, Mail,
  Edit3, Trash2, X, Camera, Save, CheckCircle2,
  Loader2, ChevronDown
} from "lucide-react";

// Import instance axios global dan helper storage
import api, { getStorageUrl } from "../../api/axios"

// Variants Animasi
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1 }
};

export default function User() {
  // States
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Modal & Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [preview, setPreview] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: '',
    status: 1, // Default 1 (Aktif)
    image: null
  });

  // 1. Load Data Awal
  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/user');
      setUsers(res.data.data || []);
    } catch (err) {
      console.error("Error fetching users:", err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const res = await api.get('/user/get-role');
      setRoles(res.data.data || []);
    } catch (err) {
      console.error("Error fetching roles:", err);
    }
  };

  // 2. Handlers
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, image: file });
      setPreview(URL.createObjectURL(file));
    }
  };

  const openModal = (user = null) => {
    if (user) {
      setEditingId(user.id);
      setFormData({
        name: user.name,
        username: user.username || '',
        email: user.email,
        password: '',
        password_confirmation: '',
        role: user.roles?.[0]?.name || '',
        status: user.status_id || 1,
        image: null,
      });
      setPreview(getStorageUrl(user.image));
    } else {
      setEditingId(null);
      setFormData({ 
        name: '', 
        username: '',
        email: '', 
        password: '', 
        password_confirmation: '',
        role: '', 
        status: 1, 
        image: null 
      });
      setPreview(null);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.password_confirmation) {
      alert("Konfirmasi password tidak cocok!");
      return;
    }

    const data = new FormData();
    data.append('name', formData.name);
    data.append('username', formData.username);
    data.append('email', formData.email);
    data.append('role', formData.role);
    data.append('status', formData.status);
    if (formData.password) data.append('password', formData.password);
    if (formData.image) data.append('image', formData.image);

    try {
      const url = editingId ? `/user/update/${editingId}` : '/user/save';
      await api.post(url, data);
      setIsModalOpen(false);
      fetchUsers();
    } catch (err) {
      const msg = err.response?.data?.message || "Terjadi kesalahan input.";
      alert(msg);
    }
  };

  const deleteUser = async (id) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus user ini?")) {
      try {
        await api.delete(`/user/delete/${id}`);
        fetchUsers();
      } catch (err) {
        alert("Gagal menghapus data.");
      }
    }
  };

  const filteredUsers = Array.isArray(users) ? users.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  return (
    <motion.div
      initial="hidden" animate="visible" variants={containerVariants}
      className="space-y-8 p-6 text-left mx-auto"
    >
      {/* HEADER SECTION */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-5xl font-black text-slate-900 tracking-tighter leading-none">
            User <span className="text-blue-600">Access</span>
          </h2>
          <p className="text-slate-400 font-medium mt-2">Kelola tim dan hak akses operasional ArsyPOS.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          onClick={() => openModal()}
          className="flex items-center justify-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-slate-200"
        >
          <UserPlus size={18} /> Tambah User
        </motion.button>
      </motion.div>

      {/* SEARCH BAR */}
      <motion.div variants={itemVariants} className="relative group">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={20} />
        <input
          type="text"
          placeholder="Cari berdasarkan nama atau email..."
          className="w-full pl-16 pr-6 py-5 bg-white border border-slate-100 rounded-[2.5rem] shadow-xl shadow-slate-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700 transition-all"
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </motion.div>

      {/* USER GRID */}
      <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-8">
        {loading ? (
          <div className="col-span-full flex flex-col items-center py-20 text-slate-300">
            <Loader2 className="animate-spin mb-4" size={40} />
            <p className="font-bold uppercase tracking-widest text-xs">Memuat Data...</p>
          </div>
        ) : (
          <AnimatePresence mode='popLayout'>
            {filteredUsers.map((user) => (
              <motion.div
                key={user.id} layout
                variants={itemVariants}
                initial="hidden" animate="visible" exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -10 }}
                className="bg-white rounded-[3.5rem] p-8 border border-slate-100 shadow-xl shadow-slate-200/50 relative group overflow-hidden"
              >
                <div className="absolute top-8 right-8">
                  <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full ${user.status_id === 1 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                    <CheckCircle2 size={12} />
                    <span className="text-[10px] font-black uppercase">{user.status_id === 1 ? 'Active' : 'Inactive'}</span>
                  </div>
                </div>

                <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mb-6 overflow-hidden border border-slate-100 shadow-inner">
                  {user.image ? (
                    <img src={getStorageUrl(user.image)} className="w-full h-full object-cover" alt="avatar" />
                  ) : (
                    <UserCircle2 size={40} className="text-slate-300" />
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-1.5 text-blue-600">
                    <UserCircle2 size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">{user.username}</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-800 tracking-tight">{user.name}</h3>
                    <div className="flex items-center gap-1.5 text-blue-600">
                      <ShieldCheck size={14} />
                      <span className="text-[10px] font-black uppercase tracking-widest">
                        {user.roles?.[0]?.name || 'No Role'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-4 border-t border-slate-50">
                    <div className="flex items-center gap-3 text-slate-400">
                      <Mail size={14} />
                      <span className="text-xs font-bold truncate">{user.email}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4">
                    <button
                      onClick={() => openModal(user)}
                      className="flex-1 py-4 bg-blue-50 hover:bg-blue-50 hover:text-blue-600 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                    >
                      <Edit3 size={14} /> Edit
                    </button>
                    <button
                      onClick={() => deleteUser(user.id)}
                      className="p-4 bg-slate-50 hover:bg-red-50 hover:text-red-500 rounded-2xl transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* MODAL FORM */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" 
            />
            
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white w-full max-w-4xl rounded-[4rem] shadow-2xl relative z-10 overflow-hidden flex flex-col md:flex-row"
            >
              {/* SISI KIRI: Image Upload */}
              <div className="md:w-1/3 bg-slate-50 p-12 flex flex-col items-center justify-center border-r border-slate-100">
                <div className="mb-8 text-center">
                  <h3 className="text-3xl font-black text-slate-900 tracking-tighter">
                    {editingId ? 'Update' : 'New'} <span className="text-blue-600">User</span>
                  </h3>
                </div>

                <label className="relative cursor-pointer group">
                  <div className="w-48 h-48 rounded-[4rem] bg-white border-4 border-white shadow-2xl flex items-center justify-center overflow-hidden transition-all duration-500 group-hover:scale-105">
                    {preview ? (
                      <img src={preview} className="w-full h-full object-cover" alt="preview" />
                    ) : (
                      <div className="flex flex-col items-center text-slate-300">
                        <Camera size={48} />
                        <span className="text-[10px] font-black mt-2 uppercase">Upload Photo</span>
                      </div>
                    )}
                  </div>
                  <input type="file" className="hidden" onChange={handleImageChange} accept="image/*" />
                  <div className="absolute bottom-2 right-2 bg-blue-600 text-white p-4 rounded-3xl shadow-xl">
                    <Edit3 size={18} />
                  </div>
                </label>
              </div>

              {/* SISI KANAN: Form Data */}
              <div className="md:w-2/3 p-12 relative">
                <button onClick={() => setIsModalOpen(false)} className="absolute top-8 right-8 text-slate-400 hover:text-slate-600">
                  <X size={24} />
                </button>

                <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Nama Lengkap</label>
                    <input type="text" required className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Username</label>
                    <input type="text" required className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold" value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} />
                  </div>

                  <div className="space-y-1 col-span-2 md:col-span-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Email Address</label>
                    <input type="email" required className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                  </div>
                  <div className="space-y-1 col-span-2 md:col-span-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Role Access</label>
                    <div className="relative">
                      <select required className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold appearance-none" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                        <option value="">Pilih Role...</option>
                        {roles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                      </select>
                      <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Password</label>
                    <input type="password" required={!editingId} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Konfirmasi Password</label>
                    <input type="password" required={!editingId} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold" value={formData.password_confirmation} onChange={e => setFormData({...formData, password_confirmation: e.target.value})} />
                  </div>

                  <div className="space-y-1 col-span-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Status Akun</label>
                    <div className="flex gap-4">
                      <button type="button" onClick={() => setFormData({...formData, status: 1})} className={`flex-1 py-4 rounded-2xl font-black text-[10px] uppercase transition-all ${formData.status === 1 ? 'bg-emerald-500 text-white' : 'bg-slate-50 text-slate-400'}`}>Active (1)</button>
                      <button type="button" onClick={() => setFormData({...formData, status: 2})} className={`flex-1 py-4 rounded-2xl font-black text-[10px] uppercase transition-all ${formData.status === 2 ? 'bg-slate-800 text-white' : 'bg-slate-50 text-slate-400'}`}>Inactive (2)</button>
                    </div>
                  </div>

                  <div className="col-span-2 mt-4">
                    <button type="submit" className="w-full py-5 bg-blue-600 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:bg-blue-700 transition-all flex items-center justify-center gap-3">
                      <Save size={18} /> {editingId ? 'Simpan Perubahan' : 'Daftarkan User Baru'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}