
import { Mail, Phone, MapPin } from 'lucide-react';
import { FaInstagram, FaTwitter, FaFacebook } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-primary text-background pt-16 pb-8 border-t border-secondary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 mb-12">
          
          <div>
            <h3 className="font-heading font-bold text-2xl tracking-wider mb-6">
              Black & White<span className="text-accent">.</span>
            </h3>
            <p className="text-gray-400 mb-6 leading-relaxed">
              Capturing timeless stories through elegant, modern, and premium photography. Available worldwide for weddings, portraits, and corporate events.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#D4AF37] hover:text-[#0A0A0A] transition-all duration-300 transform hover:-translate-y-1" aria-label="Instagram">
                <FaInstagram size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#D4AF37] hover:text-[#0A0A0A] transition-all duration-300 transform hover:-translate-y-1" aria-label="Twitter">
                <FaTwitter size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#D4AF37] hover:text-[#0A0A0A] transition-all duration-300 transform hover:-translate-y-1" aria-label="Facebook">
                <FaFacebook size={18} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-heading text-xl font-semibold mb-6">Quick Links</h4>
            <ul className="space-y-3 text-gray-400">
              <li><a href="/" className="hover:text-accent transition duration-300">Home</a></li>
              <li><a href="/gallery" className="hover:text-accent transition duration-300">Portfolio</a></li>
              <li><a href="/contact" className="hover:text-accent transition duration-300">Contact Us</a></li>
              <li><a href="/admin/login" className="hover:text-accent transition duration-300">Admin Login</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-xl font-semibold mb-6">Contact</h4>
            <ul className="space-y-4 text-gray-400">
              <li className="flex items-start">
                <MapPin className="text-accent mr-3 mt-1" size={20} />
                <span>123 Studio Gallery Street,<br/>Creative District, NY 10001</span>
              </li>
              <li className="flex items-center">
                <Phone className="text-accent mr-3" size={20} />
                <span>+91 9347581733</span>
              </li>
              <li className="flex items-center">
                <Mail className="text-accent mr-3" size={20} />
                <span>hello@blackandwhitestories.com</span>
              </li>
            </ul>
          </div>

        </div>
        
        <div className="border-t border-secondary pt-8 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} Black and White Stories. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
