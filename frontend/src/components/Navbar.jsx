import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Magnetic from './Magnetic';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);


  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Portfolio', path: '/gallery' },
    { name: 'Contact', path: '/contact' }
  ];

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'glass-dark py-4' : 'bg-transparent py-6'}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-12">
          <Magnetic>
            <div className="flex items-center cursor-pointer">
              <Link to="/" className="flex-shrink-0 flex items-center" aria-label="B&W Home">
                <span className="font-heading font-bold text-2xl tracking-widest uppercase text-background">
                  B&W<span className="text-accent">.</span>
                </span>
              </Link>
            </div>
          </Magnetic>
          
          <div className="hidden md:flex items-center space-x-10">
            {navLinks.map((link, i) => (
              <Magnetic key={i}>
                <Link 
                  to={link.path} 
                  className={`text-sm uppercase tracking-widest hover:text-accent transition duration-300 relative group ${location.pathname === link.path ? 'text-accent' : 'text-gray-300'}`}
                >
                  {link.name}
                  <span className={`absolute -bottom-2 left-0 w-full h-[1px] bg-accent transform origin-left transition-transform duration-300 ${location.pathname === link.path ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></span>
                </Link>
              </Magnetic>
            ))}
            
            <Magnetic>
              <a href="https://wa.me/919347581733" target="_blank" rel="noopener noreferrer" className="bg-background text-primary px-6 py-2 rounded-full text-sm font-semibold tracking-wider uppercase hover:bg-accent hover:text-primary transition duration-300 inline-block" aria-label="Inquire via WhatsApp">
                Inquire Now
              </a>
            </Magnetic>
          </div>

          <div className="flex items-center md:hidden relative z-[60]">
            <button 
              onClick={() => setIsOpen(!isOpen)} 
              className="text-background hover:text-accent focus:outline-none p-4 -mr-4 md:p-2 md:-mr-2"
              aria-expanded={isOpen}
              aria-label={isOpen ? "Close menu" : "Open menu"}
            >
              {isOpen ? <X size={36} /> : <Menu size={36} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: "-100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "-100%" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            className="md:hidden absolute top-0 left-0 w-full h-[100dvh] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center space-y-8 z-[55]"
          >
            {navLinks.map((link, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ delay: 0.2 + i * 0.1, duration: 0.5 }}
              >
                <Link 
                  to={link.path} 
                  onClick={() => setIsOpen(false)} 
                  className={`text-2xl uppercase tracking-widest font-light hover:text-accent transition duration-300 ${location.pathname === link.path ? 'text-accent' : 'text-gray-300'}`}
                >
                  {link.name}
                </Link>
              </motion.div>
            ))}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ delay: 0.2 + navLinks.length * 0.1, duration: 0.5 }}
            >
              <a href="https://wa.me/919347581733" onClick={() => setIsOpen(false)} target="_blank" rel="noopener noreferrer" className="bg-background text-primary px-10 py-4 rounded-full text-sm font-semibold tracking-widest uppercase hover:bg-accent hover:text-primary transition duration-300 inline-block mt-4" aria-label="Inquire via WhatsApp">
                Inquire Now
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
