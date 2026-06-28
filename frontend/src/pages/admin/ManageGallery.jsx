import { useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';
import { Trash2, ExternalLink, Search, Edit2, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import InfiniteScroll from 'react-infinite-scroll-component';

const ManageGallery = () => {
  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  const [editingId, setEditingId] = useState(null);
  const [editCaption, setEditCaption] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');

  useEffect(() => {
    const fetchImages = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/images?page=1&limit=20`);
        setImages(res.data.images);
        if (page >= res.data.pages) setHasMore(false);
      } catch (err) {
        console.error("Failed to fetch images", err);
      }
    };

    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/categories`);
        setCategories(res.data);
      } catch (err) {
        console.error("Failed to fetch categories", err);
      }
    };

    fetchImages();
    fetchCategories();
  }, []);



  const fetchMoreData = async () => {
    try {
      const nextPage = page + 1;
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/images?page=${nextPage}&limit=20`);
      setImages([...images, ...res.data.images]);
      setPage(nextPage);
      if (nextPage >= res.data.pages) setHasMore(false);
    } catch (err) {
      console.error("Failed to fetch more images", err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this image?")) {
      try {
        await axios.delete(`${import.meta.env.VITE_API_URL}/images/${id}`);
        setImages(images.filter((img) => img.id !== id));
      } catch (err) {
        console.error("Failed to delete", err);
        alert("Failed to delete image");
      }
    }
  };

  const startEditing = (img) => {
    setEditingId(img.id);
    setEditCaption(img.caption || '');
    setEditCategoryId(img.category_id || '');
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditCaption('');
    setEditCategoryId('');
  };

  const saveEdit = async (id) => {
    try {
      const res = await axios.put(`${import.meta.env.VITE_API_URL}/images/${id}`, {
        caption: editCaption,
        category_id: editCategoryId
      });
      
      setImages(images.map(img => img.id === id ? res.data : img));
      cancelEditing();
    } catch (err) {
      console.error("Failed to update image", err);
      alert("Failed to update image");
    }
  };

  const filteredImages = images.filter(img => 
    (img.caption || '').toLowerCase().includes(search.toLowerCase()) || 
    (img.category_name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout title="Gallery Management">
      
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <div className="relative w-full md:w-[400px]">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#A8B3CF]" size={18} />
          <input 
            type="text" 
            placeholder="Search images or categories..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-12 bg-[#0F2347]/50 border border-white/10 rounded-full pl-12 pr-6 text-white focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50 transition-all duration-300 font-light placeholder:text-[#A8B3CF]"
          />
        </div>
        <div className="text-[11px] text-[#A8B3CF] uppercase tracking-widest font-semibold bg-[#0F2347]/50 px-4 py-2 rounded-full border border-white/10">
          Showing <span className="text-[#D4AF37] font-bold mx-1">{filteredImages.length}</span> of {images.length}
        </div>
      </div>

      {/* Modern Table Layout */}
      {filteredImages.length > 0 ? (
        <InfiniteScroll
          dataLength={filteredImages.length}
          next={fetchMoreData}
          hasMore={hasMore && search === ''}
          loader={<div className="text-center py-4 text-[#A8B3CF]">Loading more images...</div>}
        >
          <div className="bg-[#0F2347] border border-white/10 rounded-[24px] overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#08111F] border-b border-white/10">
                  <th className="py-4 px-6 text-[11px] font-semibold text-[#A8B3CF] uppercase tracking-widest w-[100px]">Image</th>
                  <th className="py-4 px-6 text-[11px] font-semibold text-[#A8B3CF] uppercase tracking-widest w-[30%]">Caption</th>
                  <th className="py-4 px-6 text-[11px] font-semibold text-[#A8B3CF] uppercase tracking-widest">Category</th>
                  <th className="py-4 px-6 text-[11px] font-semibold text-[#A8B3CF] uppercase tracking-widest hidden md:table-cell">Date</th>
                  <th className="py-4 px-6 text-[11px] font-semibold text-[#A8B3CF] uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {filteredImages.map((img, i) => {
                    const isEven = i % 2 === 0;
                    
                    const catName = img.category_name?.toLowerCase() || '';
                    let badgeColor = 'bg-[#102040] text-[#D4AF37] border-[#D4AF37]/20';
                    if (catName.includes('wedding')) badgeColor = 'bg-[#B76E79]/10 text-[#B76E79] border-[#B76E79]/20';
                    if (catName.includes('portrait')) badgeColor = 'bg-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]/20';
                    if (catName.includes('corporate')) badgeColor = 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/20';
                    if (catName.includes('creative')) badgeColor = 'bg-[#8B5CF6]/10 text-[#8B5CF6] border-[#8B5CF6]/20';

                    return (
                      <motion.tr 
                        key={img.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.3, delay: i * 0.05 }}
                        className={`${isEven ? 'bg-transparent' : 'bg-[#08111F]/50'} hover:bg-[#14315E] transition-colors duration-300 group`}
                      >
                        <td className="py-3 px-6 border-b border-white/5">
                          <div className="w-16 h-16 rounded-[12px] bg-[#071428] overflow-hidden border border-white/10 shadow-inner">
                            <img src={img.image_url} alt={img.caption} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" loading="lazy" />
                          </div>
                        </td>
                        
                        <td className="py-3 px-6 border-b border-white/5">
                          {editingId === img.id ? (
                            <input 
                              type="text" 
                              value={editCaption} 
                              onChange={(e) => setEditCaption(e.target.value)}
                              className="w-full bg-[#071428] border border-[#D4AF37]/50 rounded-[8px] px-3 py-2 text-white text-sm focus:outline-none focus:border-[#D4AF37] transition-colors shadow-inner"
                              placeholder="Image caption..."
                              autoFocus
                            />
                          ) : (
                            <p className="text-white font-medium text-sm line-clamp-2">{img.caption || 'Untitled'}</p>
                          )}
                        </td>
                        
                        <td className="py-3 px-6 border-b border-white/5">
                          {editingId === img.id ? (
                            <select 
                              value={editCategoryId} 
                              onChange={(e) => setEditCategoryId(e.target.value)}
                              className="w-full bg-[#071428] border border-white/10 rounded-[8px] px-3 py-2 text-white text-sm focus:outline-none focus:border-[#D4AF37] transition-colors appearance-none shadow-inner"
                            >
                              {categories.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                              ))}
                            </select>
                          ) : (
                            <span className={`inline-block px-3 py-1 rounded-full text-[10px] border uppercase tracking-wider ${badgeColor}`}>
                              {img.category_name || 'Uncategorized'}
                            </span>
                          )}
                        </td>
                        
                        <td className="py-3 px-6 border-b border-white/5 hidden md:table-cell text-[12px] text-[#A8B3CF] font-medium tracking-wide">
                          {new Date(img.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </td>
                        
                        <td className="py-3 px-6 border-b border-white/5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {editingId === img.id ? (
                              <>
                                <button onClick={() => saveEdit(img.id)} className="w-8 h-8 rounded-full bg-[#D4AF37] text-[#071428] flex items-center justify-center hover:bg-yellow-400 hover:scale-110 transition-all duration-300" title="Save">
                                  <Check size={14} />
                                </button>
                                <button onClick={cancelEditing} className="w-8 h-8 rounded-full bg-white/10 text-[#A8B3CF] flex items-center justify-center hover:bg-white/20 hover:text-white transition-all duration-300" title="Cancel">
                                  <X size={14} />
                                </button>
                              </>
                            ) : (
                              <>
                                <button onClick={() => startEditing(img)} className="w-9 h-9 rounded-full bg-white/5 text-[#A8B3CF] flex items-center justify-center hover:bg-[#3B82F6]/20 hover:text-[#3B82F6] transition-all duration-300 opacity-0 group-hover:opacity-100" title="Edit">
                                  <Edit2 size={14} />
                                </button>
                                <a href={img.image_url} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-white/5 text-[#A8B3CF] flex items-center justify-center hover:bg-white/20 hover:text-white transition-all duration-300 opacity-0 group-hover:opacity-100" title="View Full">
                                  <ExternalLink size={14} />
                                </a>
                                <button onClick={() => handleDelete(img.id)} className="w-9 h-9 rounded-full bg-white/5 text-[#A8B3CF] flex items-center justify-center hover:bg-[#EF4444]/20 hover:text-[#EF4444] transition-all duration-300 opacity-0 group-hover:opacity-100" title="Delete">
                                  <Trash2 size={14} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>
        </InfiniteScroll>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 bg-[#0F2347] border border-white/10 rounded-[24px]">
          <div className="w-20 h-20 rounded-full bg-[#08111F] flex items-center justify-center mb-6 shadow-inner border border-white/10">
            <Search size={32} className="text-[#A8B3CF]" />
          </div>
          <h3 className="text-xl font-heading text-white mb-2">No Images Found</h3>
          <p className="text-[#A8B3CF] font-light max-w-sm text-center">Try adjusting your search or upload new images to this gallery collection.</p>
        </div>
      )}
    </AdminLayout>
  );
};

export default ManageGallery;
