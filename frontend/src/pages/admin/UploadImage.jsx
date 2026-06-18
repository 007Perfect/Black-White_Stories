import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';
import { UploadCloud, X, CheckCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const UploadImage = () => {
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [files, setFiles] = useState([]); // Array of { file, preview, status, progress, title }
  const [isUploading, setIsUploading] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/categories`);
        setCategories(res.data);
        if (res.data.length > 0) setCategoryId(res.data[0].id);
      } catch (err) {
        console.error("Failed to fetch categories", err);
      }
    };
    fetchCategories();
  }, []);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  }, []);

  const handleFilesChange = (selectedFiles) => {
    const validFiles = selectedFiles.filter(f => f.type.startsWith('image/'));
    if (validFiles.length !== selectedFiles.length) {
      alert("Some files were ignored because they are not valid images.");
    }

    const newFiles = validFiles.map(file => ({
      id: Math.random().toString(36).substring(7),
      file,
      preview: URL.createObjectURL(file),
      title: '',
      status: 'pending', // pending, uploading, success, error
      progress: 0
    }));

    setFiles(prev => [...prev, ...newFiles]);
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesChange(Array.from(e.dataTransfer.files));
    }
  }, []);



  const removeFile = (idToRemove) => {
    setFiles(files.filter(f => f.id !== idToRemove));
  };

  const updateFileTitle = (id, newTitle) => {
    setFiles(files.map(f => f.id === id ? { ...f, title: newTitle } : f));
  };

  const clearAll = () => {
    setFiles([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (files.length === 0 || !categoryId) {
      alert("Please select files and a category.");
      return;
    }

    setIsUploading(true);
    const token = localStorage.getItem('token');

    // Upload files sequentially to avoid overwhelming the server/Cloudinary
    for (let i = 0; i < files.length; i++) {
      const fileObj = files[i];
      if (fileObj.status === 'success') continue;

      setFiles(currentFiles => currentFiles.map(f => f.id === fileObj.id ? { ...f, status: 'uploading', progress: 10 } : f));

      const formData = new FormData();
      formData.append('image', fileObj.file);
      formData.append('category_id', categoryId);
      if (fileObj.title) formData.append('caption', fileObj.title);

      try {
        await axios.post(`${import.meta.env.VITE_API_URL}/images/upload`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setFiles(currentFiles => currentFiles.map(f => f.id === fileObj.id ? { ...f, progress: percentCompleted } : f));
          }
        });

        setFiles(currentFiles => currentFiles.map(f => f.id === fileObj.id ? { ...f, status: 'success', progress: 100 } : f));
      } catch (err) {
        console.error("Upload failed for file", fileObj.file.name, err);
        setFiles(currentFiles => currentFiles.map(f => f.id === fileObj.id ? { ...f, status: 'error', progress: 0 } : f));
      }
    }

    setIsUploading(false);
  };

  return (
    <AdminLayout title="Upload Images">
      <div className="max-w-[1000px] mx-auto space-y-8">
        
        <form onSubmit={handleSubmit} className="space-y-8">
          
          <div className="bg-[#0F2347] border border-white/10 rounded-[24px] p-8 shadow-xl">
            <label className="block text-sm font-medium text-[#A8B3CF] uppercase tracking-widest mb-4">Target Collection</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full bg-[#08111F] border border-white/10 rounded-[12px] py-4 px-5 text-white focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50 transition-all duration-300 appearance-none shadow-inner"
              required
              disabled={isUploading}
            >
              <option value="" disabled>Select a collection...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="bg-[#0F2347] border border-white/10 rounded-[24px] p-8 shadow-xl">
            <label className="block text-sm font-medium text-[#A8B3CF] uppercase tracking-widest mb-4">Upload Media</label>
            
            <div
              className={`relative flex flex-col items-center justify-center w-full min-h-[300px] border-[2px] border-dashed rounded-[20px] transition-all duration-500 overflow-hidden ${
                isDragActive ? 'border-[#D4AF37] bg-[#D4AF37]/5 scale-[0.98]' : 'border-white/10 bg-[#08111F] hover:border-white/20'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6 pointer-events-none relative z-10">
                <motion.div 
                  animate={{ y: isDragActive ? -10 : 0 }}
                  className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 transition-colors duration-500 ${isDragActive ? 'bg-[#D4AF37] text-[#071428] shadow-[0_0_30px_rgba(212,175,55,0.4)]' : 'bg-[#0F2347] border border-white/10 text-[#D4AF37]'}`}
                >
                  <UploadCloud size={32} />
                </motion.div>
                <p className="mb-3 text-lg font-heading text-white">
                  <span className="font-semibold text-[#D4AF37]">Click to upload</span> or drag & drop files
                </p>
                <p className="text-sm text-[#A8B3CF] font-light">High-resolution JPG, PNG or WEBP.</p>
              </div>
              
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handleFilesChange(Array.from(e.target.files))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                disabled={isUploading}
              />
            </div>
          </div>

          {/* Files Preview & Edit List */}
          {files.length > 0 && (
            <div className="bg-[#0F2347] border border-white/10 rounded-[24px] p-8 shadow-xl">
              <div className="flex justify-between items-center border-b border-white/10 pb-4 mb-6">
                <h3 className="text-white font-heading font-medium tracking-wide">Selected Queue ({files.length})</h3>
                <button type="button" onClick={clearAll} disabled={isUploading} className="text-sm font-medium text-[#EF4444] hover:text-red-300 transition-colors disabled:opacity-50">
                  Clear Queue
                </button>
              </div>

              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                <AnimatePresence>
                  {files.map((fileObj) => (
                    <motion.div 
                      key={fileObj.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-[#08111F] border border-white/10 rounded-[16px] p-4 flex gap-5 relative overflow-hidden group hover:bg-[#14315E] hover:border-white/20 transition-all duration-300"
                    >
                      {/* Progress Bar Background */}
                      {fileObj.status === 'uploading' && (
                        <div 
                          className="absolute left-0 top-0 bottom-0 bg-[#D4AF37]/10 transition-all duration-300 z-0"
                          style={{ width: `${fileObj.progress}%` }}
                        />
                      )}
                      
                      <div className="relative w-24 h-24 rounded-[12px] bg-black flex-shrink-0 overflow-hidden shadow-inner z-10">
                        <img src={fileObj.preview} alt="preview" className="w-full h-full object-cover" />
                        {fileObj.status === 'success' && (
                          <div className="absolute inset-0 bg-green-500/20 backdrop-blur-[2px] flex items-center justify-center">
                            <CheckCircle size={32} className="text-green-400 drop-shadow-md" />
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 flex flex-col justify-center z-10">
                        <p className="text-sm font-medium text-white line-clamp-1 mb-3" title={fileObj.file.name}>
                          {fileObj.file.name}
                        </p>
                        <input
                          type="text"
                          placeholder="Add a beautiful caption..."
                          value={fileObj.title}
                          onChange={(e) => updateFileTitle(fileObj.id, e.target.value)}
                          disabled={isUploading}
                          className="bg-[#0F2347] border border-white/10 rounded-[8px] text-sm py-2.5 px-4 text-white w-full max-w-md focus:outline-none focus:border-[#D4AF37] transition-all duration-300 placeholder:text-[#A8B3CF]/60 shadow-inner"
                        />
                      </div>

                      <div className="flex flex-col justify-center items-end z-10 w-16 border-l border-white/10 pl-4">
                        {!isUploading && fileObj.status !== 'success' && (
                          <button type="button" onClick={() => removeFile(fileObj.id)} className="w-8 h-8 rounded-full bg-white/5 hover:bg-[#EF4444]/20 text-[#A8B3CF] hover:text-[#EF4444] flex items-center justify-center transition-all duration-300">
                            <X size={16} />
                          </button>
                        )}
                        {fileObj.status === 'error' && <AlertCircle size={24} className="text-[#EF4444]" title="Upload failed" />}
                        {fileObj.status === 'uploading' && <span className="text-[#D4AF37] text-sm font-bold tracking-wider">{fileObj.progress}%</span>}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={isUploading || files.length === 0 || files.every(f => f.status === 'success')}
              className="px-10 py-4 bg-[#D4AF37] text-[#071428] font-bold tracking-widest uppercase text-sm rounded-[12px] hover:bg-yellow-400 hover:shadow-[0_10px_20px_rgba(212,175,55,0.3)] hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none flex items-center"
            >
              {isUploading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-[#071428]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Uploading {files.filter(f => f.status === 'uploading').length} of {files.filter(f => f.status !== 'success').length}
                </>
              ) : (
                <>
                  <UploadCloud size={18} className="mr-3" />
                  Start Upload {files.length > 0 ? `(${files.length})` : ''}
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </AdminLayout>
  );
};

export default UploadImage;
