import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Magnetic from './Magnetic';
import { motion } from 'framer-motion';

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

          <div className="flex items-center md:hidden">
            <button 
              onClick={() => setIsOpen(!isOpen)} 
              className="text-background hover:text-accent focus:outline-none"
              aria-expanded={isOpen}
              aria-label={isOpen ? "Close menu" : "Open menu"}
            >
              {isOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden glass-dark absolute top-full left-0 w-full pb-4 px-4 shadow-xl"
        >
          <div className="flex flex-col space-y-6 pt-4">
            {navLinks.map((link, i) => (
              <Link key={i} to={link.path} onClick={() => setIsOpen(false)} className="text-gray-300 uppercase tracking-widest text-lg hover:text-accent transition duration-300">
                {link.name}
              </Link>
            ))}
          </div>
        </motion.div>
      )}
    </motion.nav>
  );
};

export default Navbar;
