import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import CountUpModule from 'react-countup';
const CountUp = CountUpModule.default || CountUpModule;
import { useInView } from 'react-intersection-observer';
import { ArrowRight } from 'lucide-react';
import Magnetic from '../components/Magnetic';
import ImageWithFallback from '../components/ImageWithFallback';
import { collectionImages } from '../config/collectionImages';

gsap.registerPlugin(ScrollTrigger);

// =========================================================================
// COLLECTION CONFIGURATION
// =========================================================================
const collectionConfig = {
  wedding: {
    heroTitle: 'WEDDING',
    heroSubtitle: 'Timeless Traditions',
    overviewDesc: 'Capturing the vibrant colors, sacred rituals, and joyous celebrations of your traditional wedding day.',
    heroImage: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=2000&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=80',
    stats: [
      { num: 250, suffix: '+', label: 'Projects' },
      { num: 5000, suffix: '+', label: 'Photos' },
      { num: 100, suffix: '+', label: 'Clients' },
      { num: 8, suffix: '+', label: 'Years' }
    ],
    stories: [
      { title: 'Sacred Rituals', img: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=800&q=80' },
      { title: 'Vibrant Celebrations', img: 'https://images.unsplash.com/photo-1621255877546-99c55bdf1df1?auto=format&fit=crop&w=800&q=80' },
      { title: 'Intimate Traditions', img: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80' }
    ]
  },
  portrait: {
    heroTitle: 'PORTRAIT',
    heroSubtitle: 'Authentic Human Expression',
    overviewDesc: 'Crafting striking, personality-driven portraits through mastery of light and cinematic styling.',
    heroImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=2000&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=2000&q=80',
    stats: [
      { num: 500, suffix: '+', label: 'Projects' },
      { num: 3000, suffix: '+', label: 'Photos' },
      { num: 250, suffix: '+', label: 'Clients' },
      { num: 12, suffix: '+', label: 'Years' }
    ],
    stories: [
      { title: 'Executive Profiles', img: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=800&q=80' },
      { title: 'Editorial Fashion', img: 'https://images.unsplash.com/photo-1512413914845-e62a93946001?auto=format&fit=crop&w=800&q=80' },
      { title: 'Personal Brand', img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80' }
    ]
  },
  corporate: {
    heroTitle: 'CORPORATE',
    heroSubtitle: 'Professional Event Coverage',
    overviewDesc: 'Documenting your keynotes, launches, and team milestones with absolute precision and professionalism.',
    heroImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=2000&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=2000&q=80',
    stats: [
      { num: 120, suffix: '+', label: 'Projects' },
      { num: 10000, suffix: '+', label: 'Photos' },
      { num: 50, suffix: '+', label: 'Clients' },
      { num: 5, suffix: '+', label: 'Years' }
    ],
    stories: [
      { title: 'Tech Summits', img: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=800&q=80' },
      { title: 'Global Keynotes', img: 'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=800&q=80' },
      { title: 'Award Galas', img: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80' }
    ]
  },
  creative: {
    heroTitle: 'CREATIVE',
    heroSubtitle: 'Visual Art Without Limits',
    overviewDesc: 'Pushing the boundaries of imagination through avant-garde styling, surreal composites, and bold concepts.',
    heroImage: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=2000&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1500462918059-b1a0cb512f1d?auto=format&fit=crop&w=2000&q=80',
    stats: [
      { num: 80, suffix: '+', label: 'Projects' },
      { num: 500, suffix: '+', label: 'Photos' },
      { num: 40, suffix: '+', label: 'Clients' },
      { num: 15, suffix: '+', label: 'Years' }
    ],
    stories: [
      { title: 'Surreal Dimensions', img: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=800&q=80' },
      { title: 'Indie Editorials', img: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=800&q=80' },
      { title: 'Light Painting', img: 'https://images.unsplash.com/photo-1493225457124-a1a2a5ea3761?auto=format&fit=crop&w=800&q=80' }
    ]
  }
};

const fadeUpVariant = {
  hidden: { opacity: 0, y: 60 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const letterVariant = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } }
};

const initialParticles = [...Array(15)].map((_, i) => ({
  id: i,
  x: Math.random() * 100 - 50,
  delay: Math.random() * 10,
  duration: 15 + Math.random() * 20,
  left: `${Math.random() * 100}%`,
  top: `${100 + Math.random() * 20}%`
}));

const CollectionDetails = () => {
  const { slug } = useParams();
  const [images, setImages] = useState([]);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Parallax refs
  const heroRef = useRef(null);
  const bannerRef = useRef(null);
  
  const { scrollYProgress: heroScroll } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(heroScroll, [0, 1], ["0%", "50%"]);
  const heroOpacity = useTransform(heroScroll, [0, 1], [1, 0]);

  const { scrollYProgress: bannerScroll } = useScroll({ target: bannerRef, offset: ["start end", "end start"] });
  const bannerY = useTransform(bannerScroll, [0, 1], ["-20%", "20%"]);

  const [counterRef, counterInView] = useInView({ triggerOnce: true, threshold: 0.5 });

  const configKey = Object.keys(collectionConfig).includes(slug?.toLowerCase()) ? slug.toLowerCase() : 'creative';
  const currentData = collectionConfig[configKey];

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchData = async () => {
      try {
        // 1. Fetch raw curated images
        const rawImages = collectionImages[configKey]?.images || [];
        
        // 2. Validate URL exists
        const validImages = rawImages.filter(img => img && (img.image_url || img.img));
        
        // 3. Strict Deduplication by URL
        const uniqueImages = validImages.filter(
          (image, index, self) =>
            index === self.findIndex(
              (img) => (img.image_url || img.img) === (image.image_url || image.img)
            )
        );
        
        setImages(uniqueImages);
      } catch (err) {
        console.error("Error fetching category details", err);
        const rawImages = collectionImages[configKey]?.images || [];
        const validImages = rawImages.filter(img => img && (img.image_url || img.img));
        const uniqueImages = validImages.filter((image, index, self) => index === self.findIndex((img) => (img.image_url || img.img) === (image.image_url || image.img)));
        setImages(uniqueImages);
      }
    };
    fetchData();
  }, [slug, configKey]);

  const handleWhatsAppInquiry = () => {
    const message = encodeURIComponent(`Hello Black and White Stories,\n\nI am interested in your ${currentData.heroTitle} photography services.\n\nPlease share pricing and availability.`);
    window.open(`https://wa.me/919347581733?text=${message}`, '_blank');
  };

  const slides = images.map(img => ({ src: img.image_url || img.img, description: img.caption }));
  const fallbackUrl = collectionImages[configKey]?.fallback || 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80';
  
  // Ensure exactly 3 unique featured images
  const featuredImages = [...images.slice(0, 3)];
  let fallbackIndex = 0;
  const fallbacks = [
    fallbackUrl,
    'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80'
  ];
  
  while (featuredImages.length < 3) {
    const fallbackToAdd = fallbacks[fallbackIndex % fallbacks.length];
    if (!featuredImages.find(img => (img.image_url || img.img) === fallbackToAdd)) {
      featuredImages.push({
        id: `fallback-${fallbackIndex}`,
        image_url: fallbackToAdd,
        caption: 'Featured Work'
      });
    }
    fallbackIndex++;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div 
        key={slug}
        initial={{ opacity: 0, filter: 'blur(10px)' }}
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        exit={{ opacity: 0, filter: 'blur(10px)' }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full bg-primary text-background overflow-hidden min-h-screen relative"
      >
        {/* Floating Particles */}
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden opacity-20">
          {initialParticles.map((p) => (
            <motion.div
              key={p.id}
              animate={{ y: [0, -1000], x: [0, p.x], opacity: [0, 0.8, 0] }}
              transition={{ duration: p.duration, repeat: Infinity, ease: "linear", delay: p.delay }}
              className="absolute w-1 h-1 bg-[#D4AF37]/50 rounded-full blur-[1px]"
              style={{ left: p.left, top: p.top }}
            />
          ))}
        </div>

        {/* ========================================== */}
        {/* SECTION 1 - CINEMATIC HERO                 */}
        {/* ========================================== */}
        <section ref={heroRef} className="relative h-screen flex items-center justify-center overflow-hidden">
          <motion.div style={{ y: heroY, opacity: heroOpacity }} className="absolute inset-0 w-full h-full">
            <div className="absolute inset-0 bg-gradient-to-b from-primary/20 via-primary/60 to-primary z-10" />
            <motion.div initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 15, ease: "easeOut" }} className="w-full h-full absolute inset-0">
              <ImageWithFallback src={currentData.heroImage} alt={currentData.heroTitle} className="w-full h-full object-cover" fallbackSrc={fallbackUrl} collectionName={configKey} />
            </motion.div>
          </motion.div>
          
          <div className="relative z-20 text-center px-4 max-w-5xl mx-auto mt-20">
            <motion.div variants={staggerContainer} initial="hidden" animate="visible">
              <motion.h1 className="text-4xl sm:text-5xl md:text-8xl lg:text-9xl font-heading font-bold text-background tracking-wider mb-4 uppercase flex justify-center overflow-hidden">
                {Array.from(currentData.heroTitle).map((letter, i) => (
                  <motion.span key={i} variants={letterVariant} className="inline-block">
                    {letter}
                  </motion.span>
                ))}
              </motion.h1>
              <motion.p variants={fadeUpVariant} className="text-accent text-lg sm:text-xl md:text-2xl font-light tracking-widest mb-12 uppercase">
                {currentData.heroSubtitle}
              </motion.p>
              
              <motion.div variants={fadeUpVariant} className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-6 px-4 sm:px-0 w-full">
                <Magnetic>
                  <button onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })} className="bg-background text-primary w-full sm:w-auto px-10 py-4 rounded-full text-sm font-semibold uppercase tracking-widest hover:bg-gray-200 hover:scale-105 transition-all duration-300 block text-center">
                    Explore Gallery
                  </button>
                </Magnetic>
                <Magnetic>
                  <button onClick={handleWhatsAppInquiry} className="bg-transparent border border-[#D4AF37] text-[#D4AF37] w-full sm:w-auto px-10 py-4 rounded-full text-sm font-semibold uppercase tracking-widest hover:bg-[#D4AF37] hover:text-primary hover:scale-105 transition-all duration-300 shadow-[0_0_15px_rgba(212,175,55,0.2)] hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] block text-center">
                    Inquire Now
                  </button>
                </Magnetic>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* OVERVIEW PARAGRAPH (MINIMAL) */}
        <section className="py-20 bg-primary relative z-10">
          <div className="max-w-4xl mx-auto px-4 text-center">
             <motion.p 
               initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={fadeUpVariant}
               className="text-gray-300 text-lg sm:text-xl md:text-2xl font-light leading-relaxed"
             >
               {currentData.overviewDesc}
             </motion.p>
          </div>
        </section>

        {/* ========================================== */}
        {/* SECTION 2 - FEATURED MOMENTS               */}
        {/* ========================================== */}
        <section className="py-20 bg-primary relative z-10">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="mb-16 text-center">
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-heading font-bold mb-4">Featured Moments</h2>
              <p className="text-lg sm:text-xl text-gray-400 font-light tracking-wide">A glimpse into our finest work.</p>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredImages.map((img, index) => (
                <motion.div 
                  key={img.id || index} 
                  initial={{ opacity: 0, y: 40, scale: 0.95 }} 
                  whileInView={{ opacity: 1, y: 0, scale: 1 }} 
                  viewport={{ once: true, margin: "0px 0px -50px 0px" }} 
                  transition={{ duration: 0.8, delay: (index + 1) * 0.1, ease: [0.22, 1, 0.36, 1] }}
                  className="group cursor-pointer relative overflow-hidden bg-[#1A1A1A] rounded-[24px] h-[320px] md:h-[420px] lg:h-[520px] shadow-lg hover:shadow-[0_0_30px_rgba(212,175,55,0.15)] border-2 border-transparent hover:border-[#D4AF37] transition-all duration-500"
                  onClick={() => { setLightboxIndex(index); setLightboxOpen(true); }}
                >
                  <ImageWithFallback 
                    src={img.image_url || img.img} 
                    alt={img.caption || 'Featured Image'} 
                    className="absolute inset-0 w-full h-full object-cover transform scale-100 group-hover:scale-105 transition-transform duration-500 ease-[cubic-bezier(0.25,1,0.5,1)]" 
                    fallbackSrc={fallbackUrl}
                    collectionName={configKey}
                  />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/40 transition-colors duration-500 pointer-events-none" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none flex items-end p-8">
                    <h4 className="text-white text-2xl font-heading tracking-wide transform translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500 drop-shadow-md">
                      {img.caption || 'Featured Moment'}
                    </h4>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================== */}
        {/* SECTION 3 - ANIMATED STATISTICS            */}
        {/* ========================================== */}
        <section className="py-32 bg-secondary border-y border-gray-800/50 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div ref={counterRef} variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 text-center">
              {currentData.stats.map((stat, idx) => (
                <motion.div key={idx} variants={fadeUpVariant} className="group cursor-default">
                  <h4 className="text-4xl sm:text-5xl md:text-7xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-br from-[#D4AF37] to-yellow-600 mb-2 sm:mb-4 drop-shadow-[0_0_15px_rgba(212,175,55,0.2)] group-hover:drop-shadow-[0_0_25px_rgba(212,175,55,0.4)] transition-all duration-500">
                    {counterInView ? <CountUp end={stat.num} duration={2.5} suffix={stat.suffix} /> : "0"}
                  </h4>
                  <p className="text-[10px] sm:text-sm text-gray-400 uppercase tracking-[0.2em]">{stat.label}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ========================================== */}
        {/* SECTION 4 - SIGNATURE WORK                 */}
        {/* ========================================== */}
        <section className="py-40 bg-primary relative z-10">
          {/* Subtle glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#D4AF37]/5 rounded-full blur-[150px] pointer-events-none" />
          
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="mb-12 sm:mb-20 text-center">
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-heading font-bold mb-4">Signature Work</h2>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {currentData.stories.map((story, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, y: 80 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  viewport={{ once: true }} 
                  transition={{ duration: 0.8, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="group cursor-pointer block h-[450px] relative overflow-hidden bg-primary rounded-[24px]"
                >
                  <ImageWithFallback src={story.img} alt={story.title} className="absolute inset-0 w-full h-full object-cover transform scale-100 group-hover:scale-[1.08] transition-transform duration-[1200ms] ease-[cubic-bezier(0.25,1,0.5,1)]" fallbackSrc={fallbackUrl} collectionName={configKey} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-90 transition-opacity duration-700" />
                  
                  <div className="absolute bottom-0 left-0 p-10 w-full flex flex-col justify-end transform translate-y-8 group-hover:translate-y-0 transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]">
                    <h3 className="text-3xl font-heading text-background mb-4 drop-shadow-md">{story.title}</h3>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-700 delay-100">
                      <span className="text-[#D4AF37] text-xs font-semibold tracking-widest uppercase">View Gallery</span>
                      <ArrowRight className="text-[#D4AF37]" size={16} />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================== */}
        {/* SECTION 5 - FULL WIDTH PARALLAX BANNER     */}
        {/* ========================================== */}
        <section ref={bannerRef} className="relative h-[80vh] flex items-center justify-center overflow-hidden z-10">
          <motion.div style={{ y: bannerY }} className="absolute inset-0 w-full h-[120%] -top-[10%]">
            <div className="absolute inset-0 bg-black/40 z-10" />
            <ImageWithFallback src={currentData.bannerImage} alt="Banner Parallax" className="absolute inset-0 w-full h-full object-cover" fallbackSrc={fallbackUrl} collectionName={configKey} />
          </motion.div>
          <div className="relative z-20 text-center px-4">
            <motion.h2 initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 1, ease: "easeOut" }} className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-heading font-bold text-background drop-shadow-xl uppercase tracking-wide">
              Every Frame <br/> Tells A Story
            </motion.h2>
          </div>
        </section>



        {/* Lightbox Component */}
        <Lightbox open={lightboxOpen} close={() => setLightboxOpen(false)} index={lightboxIndex} slides={slides} styles={{ container: { backgroundColor: "rgba(0, 0, 0, 0.98)" } }} />

        {/* ========================================== */}
        {/* SECTION 7 - INQUIRY CTA                    */}
        {/* ========================================== */}
        <section className="py-40 bg-secondary relative overflow-hidden z-10 border-t border-gray-800/50">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#D4AF37]/10 via-transparent to-transparent opacity-50 z-0 pointer-events-none" />
          
          <div className="max-w-4xl mx-auto px-4 relative z-20 text-center">
            <motion.h2 initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="text-4xl sm:text-5xl md:text-7xl font-heading font-bold mb-12 text-background">
              Let's Create Something Beautiful
            </motion.h2>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-6 w-full px-4 sm:px-0">
              <Magnetic>
                <button onClick={handleWhatsAppInquiry} className="bg-[#D4AF37] text-primary w-full sm:w-auto px-12 py-5 rounded-full text-sm font-semibold uppercase tracking-widest hover:bg-yellow-500 hover:scale-105 transition-all duration-300 shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:shadow-[0_0_40px_rgba(212,175,55,0.6)] block text-center">
                  WhatsApp
                </button>
              </Magnetic>
              <Magnetic>
                <Link to="/contact" className="bg-transparent border border-gray-500 text-background w-full sm:w-auto px-12 py-5 rounded-full text-sm font-semibold uppercase tracking-widest hover:border-white hover:bg-white/5 hover:scale-105 transition-all duration-300 block text-center">
                  Contact Us
                </Link>
              </Magnetic>
            </motion.div>
          </div>
        </section>

        {/* ========================================== */}
        {/* SECTION 8 - RELATED COLLECTIONS            */}
        {/* ========================================== */}
        <section className="py-32 bg-primary z-10 relative">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="mb-16 text-center">
              <h2 className="text-4xl font-heading font-bold mb-4">Discover More</h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {Object.keys(collectionConfig)
                .filter(key => key !== configKey)
                .slice(0, 3)
                .map((key, i) => {
                  const catData = collectionConfig[key];
                  return (
                    <Link to={`/collections/${key}`} key={key} className="block group">
                      <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.1 }} className="cursor-pointer block h-[450px] relative overflow-hidden bg-primary rounded-[24px] shadow-lg group-hover:shadow-[0_0_30px_rgba(212,175,55,0.2)] transition-all duration-700">
                        <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all duration-700 z-10" />
                        <img src={catData.heroImage} alt={catData.heroTitle} className="absolute inset-0 w-full h-full object-cover transform scale-100 group-hover:scale-[1.08] transition-transform duration-[1200ms] ease-[cubic-bezier(0.25,1,0.5,1)]" />
                        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 border border-transparent group-hover:border-[#D4AF37]/30 m-6 rounded-[16px] transition-all duration-700">
                          <h3 className="text-3xl font-heading text-background tracking-widest uppercase mb-2 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-700 drop-shadow-md">{catData.heroTitle}</h3>
                        </div>
                      </motion.div>
                    </Link>
                  );
              })}
            </div>
          </div>
        </section>

      </motion.div>
    </AnimatePresence>
  );
};

export default CollectionDetails;
