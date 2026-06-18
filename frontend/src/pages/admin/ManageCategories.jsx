import { useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';
import { Trash2, Plus, FolderTree, Edit2, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ManageCategories = () => {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/categories`);
        setCategories(res.data);
      } catch (err) {
        console.error("Failed to fetch categories", err);
      }
    };
    fetchCategories();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;

    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/categories`, { name: newCategory });
      setCategories([...categories, res.data]);
      setNewCategory('');
      setIsAdding(false);
    } catch (err) {
      console.error("Failed to add category", err);
      alert(err.response?.data?.error || "Failed to add category");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure? This might break images associated with this category if not handled!")) {
      try {
        await axios.delete(`${import.meta.env.VITE_API_URL}/categories/${id}`);
        setCategories(categories.filter((c) => c.id !== id));
      } catch (err) {
        console.error("Failed to delete", err);
        alert("Failed to delete category");
      }
    }
  };

  const startEditing = (cat) => {
    setEditingId(cat.id);
    setEditName(cat.name);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditName('');
  };

  const saveEdit = async (id) => {
    if (!editName.trim()) {
      cancelEditing();
      return;
    }
    try {
      const res = await axios.put(`${import.meta.env.VITE_API_URL}/categories/${id}`, {
        name: editName
      });
      setCategories(categories.map(c => c.id === id ? res.data : c));
      cancelEditing();
    } catch (err) {
      console.error("Failed to update category", err);
      alert(err.response?.data?.error || "Failed to update category");
    }
  };

  return (
    <AdminLayout title="Collections Management">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <p className="text-[#A8B3CF] font-light max-w-xl">Organize your portfolio into distinct premium collections. Each collection will appear as a separate gallery on the frontend.</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-[#D4AF37] text-[#071428] px-6 py-3 rounded-full font-bold tracking-widest uppercase text-xs flex items-center hover:bg-yellow-400 hover:shadow-[0_10px_20px_rgba(212,175,55,0.3)] hover:-translate-y-0.5 transition-all duration-300 whitespace-nowrap"
        >
          <Plus size={16} className="mr-2" /> {isAdding ? 'Close Form' : 'New Collection'}
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, height: 0, y: -20 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -20 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="mb-10 overflow-hidden"
          >
            <div className="bg-[#0F2347] border border-white/10 shadow-xl rounded-[24px] p-8">
              <h3 className="text-white font-heading text-lg mb-6 tracking-wide">Create New Collection</h3>
              <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-4 items-start sm:items-end w-full">
                <div className="flex-1 w-full">
                  <label className="block text-[11px] uppercase tracking-widest font-semibold text-[#A8B3CF] mb-3">Collection Name</label>
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="e.g. Fine Art Portraits"
                    className="w-full h-[52px] bg-[#08111F] border border-white/10 rounded-[12px] px-5 text-white focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50 transition-all duration-300 placeholder:text-[#A8B3CF]/60 shadow-inner"
                    required
                    autoFocus
                  />
                </div>
                <div className="flex gap-3 w-full sm:w-auto">
                  <button type="submit" className="flex-1 sm:flex-none h-[52px] bg-[#D4AF37] text-[#071428] px-8 rounded-[12px] font-bold text-sm hover:bg-yellow-400 transition-colors">
                    Save
                  </button>
                  <button type="button" onClick={() => setIsAdding(false)} className="flex-1 sm:flex-none h-[52px] bg-[#08111F] border border-[#D4AF37] text-[#D4AF37] px-8 rounded-[12px] font-medium text-sm hover:bg-[#D4AF37]/10 transition-colors">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {categories.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence>
            {categories.map((cat, i) => (
              <motion.div 
                key={cat.id}
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="bg-[#0F2347] border border-white/10 rounded-[24px] p-8 flex flex-col justify-between group hover:bg-[#14315E] hover:border-white/20 hover:scale-[1.02] hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.3)] transition-all duration-500 relative overflow-hidden"
              >
                {/* Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#D4AF37]/0 to-[#D4AF37]/0 group-hover:from-[#D4AF37]/10 group-hover:to-transparent transition-all duration-500 pointer-events-none rounded-[24px]" />

                <div className="flex items-start justify-between mb-10 relative z-10">
                  <div className="w-14 h-14 rounded-[16px] bg-[#08111F] border border-white/10 flex items-center justify-center text-[#D4AF37] shadow-inner">
                    <FolderTree size={24} />
                  </div>
                  <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    {editingId !== cat.id && (
                      <button 
                        onClick={() => startEditing(cat)}
                        className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-[#A8B3CF] hover:bg-[#3B82F6]/20 hover:text-[#3B82F6] transition-colors"
                        title="Edit Collection"
                      >
                        <Edit2 size={16} />
                      </button>
                    )}
                    <button 
                      onClick={() => handleDelete(cat.id)}
                      className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-[#A8B3CF] hover:bg-[#EF4444]/20 hover:text-[#EF4444] transition-colors"
                      title="Delete Collection"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                
                <div className="relative z-10">
                  {editingId === cat.id ? (
                    <div className="flex items-center space-x-2 bg-[#08111F] border border-[#D4AF37] rounded-[12px] p-1 pr-2 shadow-inner">
                      <input 
                        type="text" 
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="bg-transparent px-3 py-2 text-white text-xl font-heading w-full focus:outline-none"
                        autoFocus
                      />
                      <button onClick={() => saveEdit(cat.id)} className="w-8 h-8 rounded-full bg-[#10B981]/20 flex items-center justify-center text-[#10B981] hover:bg-[#10B981] hover:text-white transition-colors shrink-0">
                        <Check size={16} />
                      </button>
                      <button onClick={cancelEditing} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#A8B3CF] hover:bg-white/20 hover:text-white transition-colors shrink-0">
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <h3 className="text-2xl font-heading text-white tracking-wide mb-2 group-hover:text-[#D4AF37] transition-colors">{cat.name}</h3>
                      <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/10">
                        <p className="text-[10px] text-[#A8B3CF] uppercase tracking-widest font-semibold">ID: {String(cat.id).substring(0,8)}</p>
                        <p className="text-[10px] bg-[#08111F] text-[#3B82F6] px-2 py-1 rounded-full border border-[#3B82F6]/20 uppercase tracking-widest font-semibold">Collection</p>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 bg-[#0F2347] border border-white/10 rounded-[24px]">
          <div className="w-20 h-20 rounded-full bg-[#08111F] flex items-center justify-center mb-6 shadow-inner border border-white/10">
            <FolderTree size={32} className="text-[#A8B3CF]" />
          </div>
          <h3 className="text-xl font-heading text-white mb-2">No Collections Yet</h3>
          <p className="text-[#A8B3CF] font-light max-w-sm text-center mb-6">Create your first collection to start organizing your photography portfolio.</p>
          <button 
            onClick={() => setIsAdding(true)}
            className="bg-[#D4AF37] text-[#071428] px-8 py-3 rounded-full font-bold tracking-widest uppercase text-xs hover:bg-yellow-400 transition-colors"
          >
            Create Collection
          </button>
        </div>
      )}

    </AdminLayout>
  );
};

export default ManageCategories;
