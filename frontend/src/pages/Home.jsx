import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion';
import axios from 'axios';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCards, Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-cards';
import 'swiper/css/pagination';
import CountUpModule from 'react-countup';
const CountUp = CountUpModule.default || CountUpModule;
import { useInView } from 'react-intersection-observer';
import { ArrowRight } from 'lucide-react';
import Magnetic from '../components/Magnetic';
import ImageWithFallback from '../components/ImageWithFallback';

// ==========================================
// TILT CARD COMPONENT
// ==========================================
const TiltCard = ({ card, index }) => {
  const ref = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 15 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 15 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["5deg", "-5deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-5deg", "5deg"]);

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.8, delay: index * 0.15, ease: [0.22, 1, 0.36, 1] }}
      className="perspective-1000 w-full flex justify-center"
    >
      <Link to={`/collections/${card.id}`} className="block w-full md:w-[240px] lg:w-[280px]">
        <motion.div
          ref={ref}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={handleMouseLeave}
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          className={`relative w-full h-[320px] md:h-[360px] lg:h-[420px] rounded-[24px] overflow-hidden group transition-all duration-700 shadow-lg ${isHovered ? 'shadow-[0_0_30px_rgba(212,175,55,0.3)]' : ''}`}
        >
          {/* Background Image */}
          <div className="absolute inset-0 w-full h-full transform-gpu overflow-hidden bg-gray-900">
            <img 
              src={card.image} 
              onError={(e) => { e.target.onerror = null; e.target.src = card.fallback; }}
              alt={card.title}
              loading="lazy"
              className={`w-full h-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.25,1,0.5,1)] ${isHovered ? 'scale-[1.08]' : 'scale-100'}`}
            />
          </div>

          {/* Gradients */}
          <div className={`absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent transition-opacity duration-700 ${isHovered ? 'opacity-80' : 'opacity-40'}`} />

          {/* Content */}
          <div className="absolute inset-0 p-6 lg:p-8 flex flex-col justify-end pointer-events-none z-20" style={{ transform: "translateZ(30px)" }}>
            
            <div className={`transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] ${isHovered ? '-translate-y-10' : 'translate-y-0'}`}>
              <h3 className="text-2xl lg:text-3xl font-heading font-bold text-white mb-1 drop-shadow-md">
                {card.title}
              </h3>
              <p className="text-gray-200 font-light text-sm lg:text-base drop-shadow-md">
                {card.subtitle}
              </p>
            </div>

            {/* Hover Elements: Gold Line, CTA */}
            <div className="absolute bottom-6 lg:bottom-8 left-6 lg:left-8 right-6 lg:right-8 flex flex-col items-start overflow-hidden">
               <div className={`h-[2px] bg-[#D4AF37] mb-3 transition-all duration-700 ease-out ${isHovered ? 'w-12 opacity-100' : 'w-0 opacity-0'}`}></div>
               <div className={`flex items-center gap-2 transition-all duration-700 ease-out ${isHovered ? 'translate-y-0 opacity-100 delay-100' : 'translate-y-4 opacity-0'}`}>
                 <span className="text-[#D4AF37] font-semibold tracking-widest uppercase text-xs">Explore Collection</span>
                 <ArrowRight className="text-[#D4AF37]" size={16} />
               </div>
            </div>

          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
};

gsap.registerPlugin(ScrollTrigger);

const fadeUpVariant = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } }
};

const initialParticles = [...Array(20)].map((_, i) => ({
  id: i,
  x: Math.random() * 100 - 50,
  delay: Math.random() * 10,
  duration: 10 + Math.random() * 20,
  left: `${Math.random() * 100}%`,
  top: `${100 + Math.random() * 20}%`
}));

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const Home = () => {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });
  
  const yParallax = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacityParallax = useTransform(scrollYProgress, [0, 1], [1, 0]);

  const [counterRef, counterInView] = useInView({ triggerOnce: true, threshold: 0.5 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        await axios.get(`${import.meta.env.VITE_API_URL}/categories`);
        await axios.get(`${import.meta.env.VITE_API_URL}/images`);
      } catch (err) {
        console.error("Error fetching data", err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="w-full bg-primary text-background overflow-hidden">
      
      {/* Hero Section */}
      <section ref={heroRef} className="relative h-screen flex items-center justify-center overflow-hidden">
        <motion.div style={{ y: yParallax, opacity: opacityParallax }} className="absolute inset-0 w-full h-full">
          <div className="absolute inset-0 bg-primary/50 z-10" />
          <ImageWithFallback 
            src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=2069&q=80" 
            alt="Wedding Photography" 
            className="absolute inset-0 w-full h-full object-cover scale-105"
            fallbackSrc="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80"
          />
        </motion.div>
        
        <div className="relative z-20 text-center px-4 max-w-5xl mx-auto mt-20">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
          >
            <motion.h1 
              variants={fadeUpVariant}
              className="text-4xl md:text-6xl lg:text-8xl font-heading font-bold text-background tracking-wide leading-tight mb-6"
            >
              Capturing Stories <br/> 
              <span className="text-accent italic font-light">That Last Forever</span>
            </motion.h1>
            <motion.div variants={fadeUpVariant} className="flex flex-wrap justify-center items-center gap-3 sm:gap-6 mb-12">
              <span className="text-xs sm:text-sm md:text-lg text-gray-300 uppercase tracking-[0.2em]">Wedding</span>
              <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
              <span className="text-xs sm:text-sm md:text-lg text-gray-300 uppercase tracking-[0.2em]">Portrait</span>
              <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
              <span className="text-xs sm:text-sm md:text-lg text-gray-300 uppercase tracking-[0.2em]">Corporate</span>
            </motion.div>
            
            <motion.div variants={fadeUpVariant} className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-6 w-full px-4 sm:px-0">
              <Magnetic>
                <Link to="/gallery" className="bg-background text-primary w-full sm:w-auto px-10 py-4 rounded-full text-sm font-semibold uppercase tracking-widest hover:bg-gray-200 transition duration-300 block text-center">
                  View Portfolio
                </Link>
              </Magnetic>
              <Magnetic>
                <a href="https://wa.me/919347581733" target="_blank" rel="noopener noreferrer" className="bg-transparent border border-gray-500 text-background w-full sm:w-auto px-10 py-4 rounded-full text-sm font-semibold uppercase tracking-widest hover:border-accent hover:text-accent transition duration-300 block text-center">
                  Book Inquiry
                </a>
              </Magnetic>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-32 bg-background text-primary relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-20">
            <motion.div 
              initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }}
              variants={fadeUpVariant}
              className="lg:w-1/2 relative"
            >
              <div className="absolute -inset-4 border border-accent rounded-sm translate-x-4 translate-y-4"></div>
              <ImageWithFallback 
                src="https://images.unsplash.com/photo-1542038784456-1ea8e935640e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80" 
                alt="Photographer" 
                className="relative z-10 w-full h-auto object-cover grayscale hover:grayscale-0 transition duration-700" 
                fallbackSrc="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80"
              />
            </motion.div>
            
            <motion.div 
              initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
              className="lg:w-1/2"
            >
              <motion.h2 variants={fadeUpVariant} className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold mb-8 leading-tight">
                Mastering the Art of <br/><span className="italic text-accent font-light">Light & Shadow</span>
              </motion.h2>
              <motion.p variants={fadeUpVariant} className="text-gray-600 text-lg mb-6 leading-relaxed font-light">
                With over a decade of experience, Black and White Stories is dedicated to turning fleeting moments into everlasting memories. We specialize in luxury weddings, captivating portraits, and high-end corporate events.
              </motion.p>
              <motion.p variants={fadeUpVariant} className="text-gray-600 text-lg mb-12 leading-relaxed font-light">
                Our approach blends raw photojournalism with fine-art aesthetics, ensuring that every image tells a unique, authentic story worth preserving.
              </motion.p>
              
              <motion.div ref={counterRef} variants={fadeUpVariant} className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
                <div>
                  <h4 className="text-4xl font-heading font-bold text-accent">
                    {counterInView ? <CountUp end={10} duration={2.5} suffix="+" /> : "0"}
                  </h4>
                  <p className="text-xs text-gray-500 uppercase tracking-widest mt-2">Years Exp.</p>
                </div>
                <div>
                  <h4 className="text-4xl font-heading font-bold text-accent">
                    {counterInView ? <CountUp end={500} duration={2.5} suffix="+" /> : "0"}
                  </h4>
                  <p className="text-xs text-gray-500 uppercase tracking-widest mt-2">Events</p>
                </div>
                <div>
                  <h4 className="text-4xl font-heading font-bold text-accent">
                    {counterInView ? <CountUp end={15} duration={2.5} /> : "0"}
                  </h4>
                  <p className="text-xs text-gray-500 uppercase tracking-widest mt-2">Awards</p>
                </div>
                <div>
                  <h4 className="text-4xl font-heading font-bold text-accent">100%</h4>
                  <p className="text-xs text-gray-500 uppercase tracking-widest mt-2">Passion</p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ========================================== */}
      {/* SECTION - OUR EXPERTISE COLLECTIONS        */}
      {/* ========================================== */}
      <section className="py-40 relative overflow-hidden bg-primary">
        {/* Dark Luxury Gradient & Radial Glows */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#1a1c29] via-primary to-primary z-0" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#D4AF37]/5 rounded-full blur-[120px] z-0 pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[150px] z-0 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-[400px] bg-[#D4AF37]/5 rounded-full blur-[150px] z-0 pointer-events-none" />

        {/* Floating Particles */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden opacity-30">
          {initialParticles.map((p) => (
            <motion.div
              key={p.id}
              animate={{
                y: [0, -1000],
                x: [0, p.x],
                opacity: [0, 0.8, 0]
              }}
              transition={{
                duration: p.duration,
                repeat: Infinity,
                ease: "linear",
                delay: p.delay
              }}
              className="absolute w-1 h-1 bg-accent/40 rounded-full blur-[1px]"
              style={{
                left: p.left,
                top: p.top
              }}
            />
          ))}
        </div>

        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-24">
            <motion.h2 
              initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
              className="text-4xl md:text-6xl lg:text-7xl font-heading font-bold text-background mb-6 flex justify-center flex-wrap gap-x-2 sm:gap-x-4"
            >
              {Array.from("Our Expertise").map((letter, i) => (
                <motion.span key={i} variants={fadeUpVariant} className={letter === ' ' ? 'w-4' : ''}>
                  {letter}
                </motion.span>
              ))}
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.5 }}
              className="text-gray-400 text-lg md:text-xl font-light tracking-wide max-w-2xl mx-auto"
            >
              Explore our carefully crafted photography collections.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 justify-items-center">
            {[
              { id: 'wedding', title: 'WEDDING', subtitle: 'Timeless Traditions', image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80', fallback: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80' },
              { id: 'portrait', title: 'PORTRAIT', subtitle: 'Authentic Personal Branding', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80', fallback: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80' },
              { id: 'corporate', title: 'CORPORATE', subtitle: 'Professional Event Coverage', image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80', fallback: 'https://images.unsplash.com/photo-1556761175-5973dc0f32b7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80' },
              { id: 'creative', title: 'CREATIVE', subtitle: 'Artistic Visual Storytelling', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80', fallback: 'https://images.unsplash.com/photo-1499781350541-7783f6c6a0c8?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80' }
            ].map((card, i) => (
              <TiltCard key={i} card={card} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-32 bg-secondary relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <motion.h2 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
            className="text-3xl md:text-5xl font-heading font-bold text-background mb-12 sm:mb-16"
          >
            Client Stories
          </motion.h2>

          <Swiper
            effect={'cards'}
            grabCursor={true}
            modules={[EffectCards, Autoplay, Pagination]}
            autoplay={{ delay: 3000, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            className="w-[300px] sm:w-[450px] md:w-[600px]"
          >
            {[1, 2, 3].map((item) => (
              <SwiperSlide key={item} className="bg-primary border border-gray-700 rounded-xl p-10 text-center shadow-2xl">
                <div className="flex justify-center mb-6">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-5 h-5 text-accent fill-current mx-1" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                  ))}
                </div>
                <p className="text-gray-300 italic text-lg mb-8 leading-relaxed">
                  "Absolutely breathtaking work! They captured our wedding day with such elegance and emotion. Every time we look at our album, we are transported back to those magical moments."
                </p>
                <h4 className="text-background font-heading text-xl uppercase tracking-widest">Sarah & James</h4>
                <p className="text-gray-500 text-sm mt-1">Wedding Photography</p>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-32 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-black/40 z-10" />
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1606214815456-55998dfc381c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80" alt="Camera" className="w-full h-full object-cover opacity-30 grayscale" />
        </div>
        
        <div className="max-w-4xl mx-auto px-4 relative z-20 text-center">
          <motion.h2 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
            className="text-4xl md:text-6xl lg:text-7xl font-heading font-bold mb-8 text-background"
          >
            Let's Tell Your Story
          </motion.h2>
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
            className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-6 mt-12 px-4 sm:px-0 w-full"
          >
            <Magnetic>
              <Link to="/contact" className="bg-accent text-primary w-full sm:w-auto px-10 py-4 rounded-full text-sm font-semibold uppercase tracking-widest hover:bg-yellow-500 transition duration-300 block text-center">
                Contact Us
              </Link>
            </Magnetic>
            <Magnetic>
              <a href="https://wa.me/919347581733" target="_blank" rel="noopener noreferrer" className="bg-transparent border border-gray-400 text-background w-full sm:w-auto px-10 py-4 rounded-full text-sm font-semibold uppercase tracking-widest hover:border-white transition duration-300 block text-center">
                WhatsApp
              </a>
            </Magnetic>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
