import { useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';
import { motion } from 'framer-motion';
import { 
  Image as ImageIcon, 
  FolderTree, 
  Activity, 
  UploadCloud, 
  TrendingUp,
  Globe,
  Camera,
  ArrowRight,
  Clock,
  Plus
} from 'lucide-react';
import { Link } from 'react-router-dom';
import CountUpModule from 'react-countup';
const CountUp = CountUpModule.default || CountUpModule;

const accentStyles = {
  blue: {
    bg: 'bg-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]/20',
    borderHover: 'group-hover:from-[#3B82F6]/10 group-hover:to-transparent',
    iconColor: 'text-[#3B82F6]'
  },
  gold: {
    bg: 'bg-[#D4AF37]/10 text-[#D4AF37] border-[#D4AF37]/20',
    borderHover: 'group-hover:from-[#D4AF37]/10 group-hover:to-transparent',
    iconColor: 'text-[#D4AF37]'
  },
  green: {
    bg: 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/20',
    borderHover: 'group-hover:from-[#10B981]/10 group-hover:to-transparent',
    iconColor: 'text-[#10B981]'
  },
  purple: {
    bg: 'bg-[#8B5CF6]/10 text-[#8B5CF6] border-[#8B5CF6]/20',
    borderHover: 'group-hover:from-[#8B5CF6]/10 group-hover:to-transparent',
    iconColor: 'text-[#8B5CF6]'
  }
};

const StatCard = ({ title, value, icon: Icon, delay, trend, accent = 'gold' }) => {
  const styles = accentStyles[accent];
  
  return (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    className="bg-[#102347] border border-white/5 rounded-[24px] p-7 relative overflow-hidden group hover:scale-[1.03] hover:-translate-y-1 hover:shadow-[0_15px_30px_rgba(0,0,0,0.3)] hover:bg-[#14315E] transition-all duration-300"
  >
    <div className={`absolute inset-0 bg-gradient-to-br from-transparent to-transparent transition-all duration-500 pointer-events-none rounded-[24px] ${styles.borderHover}`} />
    
    <div className="relative z-10 flex flex-col h-full justify-between">
      <div className="flex justify-between items-start mb-6">
        <div className={`w-12 h-12 rounded-[16px] flex items-center justify-center border shadow-inner ${styles.bg}`}>
          <Icon size={24} className={styles.iconColor} />
        </div>
        {trend && (
          <div className="flex items-center space-x-1 text-[#10B981] bg-[#10B981]/10 px-2.5 py-1 rounded-full border border-[#10B981]/20">
            <TrendingUp size={12} />
            <span className="text-xs font-semibold">{trend}</span>
          </div>
        )}
      </div>
      
      <div>
        <h3 className="font-medium text-sm text-[#A8B3CF] tracking-wide uppercase mb-1">{title}</h3>
        <p className="text-4xl font-heading font-bold text-white">
          <CountUp end={value} duration={2} separator="," />
        </p>
      </div>
    </div>
  </motion.div>
  );
};

const QuickActionCard = ({ title, description, icon: Icon, path, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
  >
    <Link 
      to={path}
      className="block bg-[#102347] border border-white/5 rounded-[24px] p-6 relative overflow-hidden group hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] transition-all duration-500"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#D4AF37]/0 to-[#D4AF37]/0 group-hover:from-[#D4AF37]/10 group-hover:to-transparent transition-all duration-500 pointer-events-none" />
      <div className="flex items-start justify-between relative z-10 mb-6">
        <div className="w-14 h-14 rounded-full bg-[#071428] border border-white/10 flex items-center justify-center text-[#D4AF37] shadow-inner group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
          <Icon size={24} />
        </div>
        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-[#A8B3CF] group-hover:bg-[#D4AF37] group-hover:text-[#071428] transition-colors duration-300">
          <ArrowRight size={18} />
        </div>
      </div>
      <div className="relative z-10">
        <h3 className="text-white font-heading text-lg tracking-wide mb-1 group-hover:text-[#D4AF37] transition-colors">{title}</h3>
        <p className="text-xs text-[#A8B3CF] font-light leading-relaxed">{description}</p>
      </div>
    </Link>
  </motion.div>
);

const Dashboard = () => {
  const [stats, setStats] = useState({ images: 0, categories: 0, recentContacts: 0, recentUploads: [], activityGraph: [] });
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch stats, categories, and images simultaneously
        const [statsRes, catRes, imgRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_API_URL}/dashboard/stats`),
          axios.get(`${import.meta.env.VITE_API_URL}/categories`),
          axios.get(`${import.meta.env.VITE_API_URL}/images`)
        ]);

        setStats({
          images: statsRes.data.totalImages,
          categories: statsRes.data.totalCategories,
          recentContacts: statsRes.data.recentContacts,
          recentUploads: statsRes.data.recentUploads,
          activityGraph: statsRes.data.activityGraph
        });

        // Compute local collection overview data
        const categories = catRes.data;
        const images = imgRes.data;

        const collectionData = categories.map(cat => {
          const catImages = images.filter(img => img.category_id === cat.id);
          const count = catImages.length;
          // Get latest image for thumbnail
          const latestImage = catImages.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
          
          return {
            ...cat,
            count,
            thumbnail: latestImage ? latestImage.image_url : null,
            lastUpdated: latestImage ? new Date(latestImage.created_at) : null
          };
        });

        setCollections(collectionData);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching dashboard data", err);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <AdminLayout title="Dashboard">
        <div className="flex h-[60vh] items-center justify-center">
          <div className="w-12 h-12 rounded-full border-2 border-[#D4AF37]/30 border-t-[#D4AF37] animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Dashboard">
      
      {/* SECTION 1: WELCOME HERO */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative bg-[#102347] border border-white/5 rounded-[32px] p-6 sm:p-10 lg:p-14 mb-10 overflow-hidden shadow-2xl"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#D4AF37]/5 to-transparent pointer-events-none" />
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-[#D4AF37]/10 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="relative z-10 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-heading text-white mb-4">
            Welcome Back, <span className="text-[#D4AF37]">Admin</span>
          </h1>
          <p className="text-lg text-[#A8B3CF] font-light leading-relaxed max-w-2xl">
            Manage your high-end photography collections, monitor uploads, and handle client inquiries from your luxury studio control center.
          </p>
        </div>
      </motion.div>

      {/* SECTION 2: QUICK ACTIONS */}
      <div className="mb-10">
        <h2 className="text-xs uppercase tracking-[0.2em] text-[#A8B3CF] font-bold mb-6 ml-2">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <QuickActionCard 
            title="Upload Images" 
            description="Add high-res photos to your collections." 
            icon={UploadCloud} 
            path="/admin/upload" 
            delay={0.1} 
          />
          <QuickActionCard 
            title="Create Category" 
            description="Organize portfolios into premium sets." 
            icon={FolderTree} 
            path="/admin/categories" 
            delay={0.2} 
          />
          <QuickActionCard 
            title="Manage Gallery" 
            description="Edit, curate, and remove photos." 
            icon={ImageIcon} 
            path="/admin/gallery" 
            delay={0.3} 
          />
          <QuickActionCard 
            title="View Website" 
            description="Preview your live studio frontend." 
            icon={Globe} 
            path="/" 
            delay={0.4} 
          />
        </div>
      </div>

      {/* SECTION 3: STATISTICS */}
      <div className="mb-10">
        <h2 className="text-xs uppercase tracking-[0.2em] text-[#A8B3CF] font-bold mb-6 ml-2">Studio Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Total Images" value={stats.images} icon={ImageIcon} delay={0.2} trend="+12%" accent="blue" />
          <StatCard title="Categories" value={stats.categories} icon={FolderTree} delay={0.3} trend="+3%" accent="gold" />
          <StatCard title="Recent Inquiries" value={stats.recentContacts} icon={Activity} delay={0.4} trend="+8%" accent="green" />
          <StatCard title="Uploads (7d)" value={stats.recentUploads.length} icon={UploadCloud} delay={0.5} accent="purple" />
        </div>
      </div>

      {/* SECTION 4: RECENT UPLOADS */}
      <div className="mb-10">
        <div className="flex justify-between items-end mb-6 ml-2 mr-2">
          <h2 className="text-xs uppercase tracking-[0.2em] text-[#A8B3CF] font-bold">Recent Uploads</h2>
          <Link to="/admin/gallery" className="text-xs text-[#D4AF37] uppercase tracking-widest font-semibold hover:text-white transition-colors">View All</Link>
        </div>
        
        {stats.recentUploads && stats.recentUploads.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {stats.recentUploads.slice(0, 4).map((img, i) => {
              const catName = img.category_name?.toLowerCase() || '';
              let badgeColor = 'bg-[#08111F] text-[#D4AF37] border-[#D4AF37]/20';
              if (catName.includes('wedding')) badgeColor = 'bg-[#B76E79]/10 text-[#B76E79] border-[#B76E79]/20';
              if (catName.includes('portrait')) badgeColor = 'bg-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]/20';
              if (catName.includes('corporate')) badgeColor = 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/20';
              if (catName.includes('creative')) badgeColor = 'bg-[#8B5CF6]/10 text-[#8B5CF6] border-[#8B5CF6]/20';

              return (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 + (i * 0.1) }}
                  key={img.id}
                  className="bg-[#102347] border border-white/5 rounded-[24px] p-5 flex items-center gap-4 group hover:bg-[#14315E] hover:border-white/20 transition-all duration-300"
                >
                  <div className="w-16 h-16 rounded-[12px] bg-[#071428] border border-white/10 overflow-hidden flex-shrink-0 shadow-inner">
                    <img src={img.image_url} alt={img.caption} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" loading="lazy" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate mb-1.5">{img.caption || 'Untitled'}</p>
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] border uppercase tracking-wider mb-2 ${badgeColor}`}>
                      {img.category_name || 'Uncategorized'}
                    </span>
                    <div className="flex items-center text-[10px] text-[#A8B3CF] uppercase tracking-widest font-semibold">
                      <Clock size={10} className="mr-1" />
                      {new Date(img.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#102347] border border-white/5 rounded-[24px] p-12 flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-[#071428] flex items-center justify-center mb-4 text-[#A8B3CF]">
              <Camera size={28} />
            </div>
            <h3 className="text-white font-heading text-lg mb-2">📸 No uploads yet</h3>
            <p className="text-[#A8B3CF] text-sm font-light">Upload your first collection image.</p>
          </div>
        )}
      </div>

      {/* SECTION 5: COLLECTION OVERVIEW */}
      <div className="mb-10">
        <div className="flex justify-between items-end mb-6 ml-2 mr-2">
          <h2 className="text-xs uppercase tracking-[0.2em] text-[#A8B3CF] font-bold">Collection Overview</h2>
          <Link to="/admin/categories" className="text-xs text-[#D4AF37] uppercase tracking-widest font-semibold hover:text-white transition-colors">Manage All</Link>
        </div>

        {collections.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {collections.slice(0, 8).map((col, i) => (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + (i * 0.1) }}
                key={col.id}
                className="bg-[#102347] border border-white/5 rounded-[24px] p-4 flex flex-col group hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.3)] hover:border-[#D4AF37]/30 transition-all duration-500"
              >
                <div className="aspect-[4/3] w-full bg-[#08111F] rounded-[16px] overflow-hidden mb-5 border border-white/5 relative">
                  {col.thumbnail ? (
                    <img src={col.thumbnail} alt={col.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" loading="lazy" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-[#A8B3CF]/50">
                      <FolderTree size={32} className="mb-2 opacity-50" />
                      <span className="text-[10px] uppercase tracking-widest font-semibold">Empty</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071428] via-transparent to-transparent opacity-60" />
                  <div className="absolute bottom-3 left-3 bg-[#071428]/80 backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-full flex items-center">
                    <ImageIcon size={10} className="text-[#D4AF37] mr-1.5" />
                    <span className="text-[10px] text-white font-bold tracking-wider">{col.count} Images</span>
                  </div>
                </div>

                <div className="px-2 pb-2">
                  <h3 className="text-lg font-heading text-white mb-3 group-hover:text-[#D4AF37] transition-colors line-clamp-1">{col.name}</h3>
                  <div className="flex justify-between items-center pt-3 border-t border-white/10">
                    <div className="text-[10px] text-[#A8B3CF] uppercase tracking-widest font-semibold flex items-center">
                      <Clock size={10} className="mr-1" />
                      {col.lastUpdated ? col.lastUpdated.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Never'}
                    </div>
                    <Link to="/admin/upload" className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center text-[#A8B3CF] hover:bg-[#D4AF37] hover:text-[#071428] transition-colors">
                      <Plus size={14} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-[#102347] border border-white/5 rounded-[24px] p-12 flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-[#071428] flex items-center justify-center mb-4 text-[#A8B3CF]">
              <FolderTree size={28} />
            </div>
            <h3 className="text-white font-heading text-lg mb-2">📁 No Collections Created</h3>
            <p className="text-[#A8B3CF] text-sm font-light">Create your first category.</p>
          </div>
        )}
      </div>

      {/* SECTION 6: ACTIVITY GRAPH */}
      <div className="mb-10">
        <h2 className="text-xs uppercase tracking-[0.2em] text-[#A8B3CF] font-bold mb-6 ml-2">Yearly Overview</h2>
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.8 }}
          className="bg-[#102347] border border-white/5 rounded-[24px] p-4 sm:p-8 flex flex-col hover:border-white/10 transition-all duration-300 overflow-x-auto"
        >
          <div className="flex justify-between items-center mb-8 min-w-[500px]">
            <h3 className="text-lg font-heading font-medium text-white tracking-wide">Upload Activity</h3>
            <span className="text-[10px] text-[#D4AF37] uppercase tracking-widest font-semibold bg-[#D4AF37]/10 px-3 py-1.5 rounded-full border border-[#D4AF37]/20">2026</span>
          </div>
          
          {/* Reduced height by 50% (h-72 to h-36) */}
          <div className="h-40 flex items-end justify-between space-x-2 md:space-x-6 mt-auto px-2 min-w-[500px]">
            {stats.activityGraph && stats.activityGraph.length > 0 ? stats.activityGraph.map((val, i) => {
              const max = Math.max(...stats.activityGraph) || 1;
              return (
                <div key={i} className="w-full flex flex-col items-center group h-full justify-end relative">
                  <div className="absolute -top-10 bg-[#08111F] border border-white/10 text-white text-[10px] uppercase tracking-wider py-1.5 px-3 rounded-[8px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-xl whitespace-nowrap z-10 pointer-events-none font-semibold">
                    {val} Actions
                  </div>
                  <motion.div 
                    initial={{ height: 0 }} 
                    animate={{ height: `${Math.max((val / max) * 100, 2)}%` }} 
                    transition={{ duration: 1.2, delay: 0.8 + (i * 0.05), ease: [0.22, 1, 0.36, 1] }}
                    className="w-full bg-gradient-to-t from-[#3B82F6]/80 to-[#D4AF37]/80 opacity-70 group-hover:opacity-100 group-hover:shadow-[0_0_15px_rgba(212,175,55,0.4)] rounded-t-[6px] transition-all duration-300 cursor-pointer"
                  />
                </div>
              );
            }) : <div className="text-[#A8B3CF] w-full text-center py-10 font-light">No data available</div>}
          </div>
          
          <div className="flex justify-between text-[10px] text-[#A8B3CF] uppercase tracking-widest mt-6 font-semibold border-t border-white/5 pt-6 px-2 min-w-[500px]">
            <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span>
            <span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span>
          </div>
        </motion.div>
      </div>

    </AdminLayout>
  );
};

export default Dashboard;
