import { useContext, useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, Image as ImageIcon, UploadCloud, FolderTree, LogOut, Bell } from 'lucide-react';

const AdminLayout = ({ children, title }) => {
  const { logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const [inquiries, setInquiries] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    const fetchInquiries = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/contact`);
        setInquiries(res.data || []);
      } catch (err) {
        console.error("Error fetching inquiries", err);
      }
    };
    fetchInquiries();
  }, []);

  // Close notifications if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Gallery', path: '/admin/gallery', icon: ImageIcon },
    { name: 'Upload', path: '/admin/upload', icon: UploadCloud },
    { name: 'Categories', path: '/admin/categories', icon: FolderTree },
  ];

  return (
    <div className="min-h-screen bg-[#071428] text-[#FFFFFF] flex font-sans">
      {/* Sidebar */}
      <aside className="w-[280px] bg-[#071428] border-r border-white/10 hidden md:flex flex-col relative z-20 shadow-[4px_0_24px_rgba(0,0,0,0.5)]">
        <div className="h-[90px] flex items-center px-10 border-b border-white/10">
          <Link to="/" className="inline-block group">
            <span className="font-heading font-bold text-2xl tracking-widest text-white group-hover:opacity-80 transition-opacity">
              B&W<span className="text-[#D4AF37]">.</span>
            </span>
          </Link>
        </div>
        <div className="flex-1 py-8 px-4 space-y-2">
          <div className="text-[10px] uppercase tracking-widest text-[#94A3B8] font-semibold mb-4 px-4">Menu</div>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`relative flex items-center space-x-4 px-6 py-4 rounded-[16px] transition-all duration-500 group overflow-hidden ${
                  isActive ? 'bg-[#D4AF37]/10 text-white font-bold' : 'text-[#A8B3CF] hover:text-white hover:bg-white/5'
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.8)]" />
                )}
                <Icon size={20} className={`transition-all duration-500 ${isActive ? 'text-[#D4AF37] scale-110' : 'group-hover:scale-110 group-hover:text-white'}`} />
                <span className="text-[15px] tracking-wide">{item.name}</span>
              </Link>
            );
          })}
        </div>
        <div className="p-6 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex items-center space-x-4 px-6 py-4 w-full text-[#A8B3CF] hover:text-[#EF4444] hover:bg-[#EF4444]/10 rounded-[16px] transition-all duration-300 group"
          >
            <LogOut size={20} className="group-hover:text-[#EF4444] transition-colors group-hover:scale-110" />
            <span className="text-[15px] font-medium tracking-wide">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden bg-[#071428] relative">
        {/* Glow Effects in Background */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#D4AF37]/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#3B82F6]/5 rounded-full blur-[120px] pointer-events-none" />
        
        {/* Top Header */}
        <header className="h-[90px] bg-[#071428]/70 backdrop-blur-2xl border-b border-white/10 flex items-center justify-between px-10 sticky top-0 z-50">
          <div>
            <h1 className="text-2xl font-heading text-white tracking-wide">{title}</h1>
            <p className="text-sm text-[#A8B3CF] mt-1 font-light tracking-wide">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center space-x-6">
            <div className="hidden sm:block text-right">
              <p className="text-[11px] text-[#D4AF37] tracking-widest uppercase font-semibold">Studio Label</p>
              <p className="text-sm font-medium text-white tracking-wide">Admin Workspace</p>
            </div>
            
            {/* Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative w-12 h-12 rounded-full border flex items-center justify-center transition-all duration-300 shadow-lg ${
                  showNotifications ? 'bg-[#14315E] border-white/20 text-white' : 'bg-[#102347] border-white/10 text-[#A8B3CF] hover:text-white hover:border-white/20 hover:scale-105'
                }`}
              >
                <Bell size={20} />
                {inquiries.length > 0 && (
                  <span className="absolute top-3 right-3 w-2 h-2 bg-[#D4AF37] rounded-full shadow-[0_0_8px_rgba(212,175,55,1)]" />
                )}
              </button>

              {/* Dropdown Menu */}
              {showNotifications && (
                <div className="absolute top-full right-0 mt-4 w-80 bg-[#102347] border border-white/10 rounded-[20px] shadow-[0_20px_40px_rgba(0,0,0,0.5)] overflow-hidden z-50 animate-in fade-in slide-in-from-top-4 duration-200">
                  <div className="p-4 border-b border-white/10 flex justify-between items-center bg-[#071428]/50">
                    <h3 className="text-white font-heading font-medium tracking-wide">Recent Inquiries</h3>
                    <span className="text-[10px] text-[#D4AF37] uppercase tracking-widest bg-[#D4AF37]/10 px-2 py-0.5 rounded-full">{inquiries.length} New</span>
                  </div>
                  
                  <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                    {inquiries.length > 0 ? (
                      inquiries.slice(0, 5).map((inq) => (
                        <div key={inq.id} className="p-4 border-b border-white/5 hover:bg-[#14315E]/50 transition-colors cursor-default">
                          <div className="flex justify-between items-start mb-1">
                            <p className="text-sm font-medium text-white">{inq.name}</p>
                            <p className="text-[10px] text-[#A8B3CF] font-medium tracking-wider">
                              {new Date(inq.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </p>
                          </div>
                          <p className="text-xs text-[#A8B3CF] mb-2 truncate"><span className="font-semibold text-[#D4AF37]">Type:</span> {inq.event_type}</p>
                          <p className="text-xs text-[#94A3B8] font-light line-clamp-2 leading-relaxed">{inq.message}</p>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center">
                        <p className="text-sm text-[#A8B3CF] font-light">No new inquiries.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-[#071428] relative">
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_right,_rgba(212,175,55,0.02)_0%,_transparent_40%)]" />
          <div className="max-w-[1400px] mx-auto relative z-10">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
