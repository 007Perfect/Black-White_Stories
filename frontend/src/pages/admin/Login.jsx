import { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Camera, Aperture, Film } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';

const Login = () => {
  const { login, admin } = useContext(AuthContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [focusedInput, setFocusedInput] = useState(null);
  const [error, setError] = useState('');

  if (admin) {
    navigate('/admin/dashboard');
  }

  const onSubmit = async e => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/admin/dashboard');
    } catch (err) {
      console.error("Login failed:", err);
      const msg = err.response?.data?.error || err.message || 'Invalid credentials';
      setError(msg);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.96, y: 20 },
    visible: { 
      opacity: 1, 
      scale: 1, 
      y: 0, 
      transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.12 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15, scale: 0.98 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }
  };

  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#06122B] via-[#0A1733] to-[#0E1A35] relative font-sans px-4 py-8 sm:py-12 overflow-hidden">
      
      {/* Vignette & Radial Glow */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,_transparent_0%,_#06122B_150%)]" />
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,_rgba(212,175,55,0.03)_0%,_transparent_60%)]" />

      {/* Photography Branding Background Collage */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden opacity-[0.04]">
        <Camera size={500} strokeWidth={0.5} className="absolute -left-[5%] top-[5%] text-white rotate-[-15deg]" />
        <Aperture size={700} strokeWidth={0.5} className="absolute right-[-10%] bottom-[-10%] text-white rotate-[45deg]" />
        <Film size={600} strokeWidth={0.5} className="absolute left-[15%] bottom-[-25%] text-white rotate-[10deg]" />
      </div>

      {/* Premium Container */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-[500px] bg-[#0E1A35]/60 backdrop-blur-xl border border-white/[0.08] p-6 sm:p-12 rounded-[24px] shadow-[0_40px_80px_rgba(0,0,0,0.5)] relative z-10 flex flex-col items-center"
      >
        {/* Logo */}
        <motion.div variants={itemVariants} className="text-center mb-8">
          <Link to="/" className="inline-block group">
            <h1 className="text-4xl sm:text-5xl font-heading font-normal text-white tracking-widest transition-opacity duration-500 group-hover:opacity-80">
              B&W<span className="text-[#D4AF37]">.</span>
            </h1>
          </Link>
        </motion.div>

        {/* Heading & Subtitle */}
        <motion.div variants={itemVariants} className="flex flex-col items-center mb-10 w-full text-center">
          <h2 className="text-2xl sm:text-[28px] font-heading font-normal text-white tracking-wide mb-3">
            Admin Portal
          </h2>
          <p className="text-[#9CA3AF] text-sm font-light tracking-wide max-w-[85%]">
            Manage collections, galleries and photography content.
          </p>
          {/* Gold Accent Line */}
          <div className="w-[80px] h-[2px] bg-[#D4AF37] mt-8" />
        </motion.div>

        {/* Form */}
        <motion.form variants={itemVariants} className="space-y-5 w-full" onSubmit={onSubmit}>
          
          {error && <div className="text-red-400 text-center text-sm">{error}</div>}
          
          {/* Email Field */}
          <div className="relative group">
            <div className={`absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none transition-colors duration-300 ${focusedInput === 'email' || email ? 'text-[#D4AF37]' : 'text-[#9CA3AF]'}`}>
              <Mail size={20} strokeWidth={1.5} />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onFocus={() => setFocusedInput('email')}
              onBlur={() => setFocusedInput(null)}
              placeholder="Email Address"
              className={`w-full h-[60px] rounded-[16px] bg-[#122143]/80 border ${focusedInput === 'email' ? 'border-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.15)]' : 'border-white/5'} text-white placeholder-[#9CA3AF]/60 pl-[52px] pr-5 focus:outline-none transition-all duration-300 font-light text-base`}
              required
            />
          </div>
          
          {/* Password Field */}
          <div className="relative group">
            <div className={`absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none transition-colors duration-300 ${focusedInput === 'password' || password ? 'text-[#D4AF37]' : 'text-[#9CA3AF]'}`}>
              <Lock size={20} strokeWidth={1.5} />
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setFocusedInput('password')}
              onBlur={() => setFocusedInput(null)}
              placeholder="Password"
              className={`w-full h-[60px] rounded-[16px] bg-[#122143]/80 border ${focusedInput === 'password' ? 'border-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.15)]' : 'border-white/5'} text-white placeholder-[#9CA3AF]/60 pl-[52px] pr-5 focus:outline-none transition-all duration-300 font-light text-base`}
              required
            />
          </div>

          <div className="pt-6">
            <button
              type="submit"
              className="w-full h-[60px] rounded-[16px] bg-[#0A1733] border border-[#D4AF37] text-white font-medium tracking-wide transition-all duration-300 hover:bg-[#D4AF37] hover:text-[#06122B] hover:-translate-y-[2px] hover:shadow-[0_12px_24px_rgba(212,175,55,0.25)] flex items-center justify-center"
            >
              Access Dashboard
            </button>
          </div>
        </motion.form>
      </motion.div>
    </div>
  );
};

export default Login;
