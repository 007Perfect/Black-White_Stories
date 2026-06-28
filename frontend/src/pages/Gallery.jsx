import { useState, useEffect } from 'react';
import axios from 'axios';
import Masonry from 'react-masonry-css';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import InfiniteScroll from 'react-infinite-scroll-component';
import { MessageCircle } from 'lucide-react';
import ImageWithFallback from '../components/ImageWithFallback';

const fadeUpVariant = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }
};

const ImageCard = ({ img, onClick }) => {
  const [ref, inView] = useInView({ triggerOnce: true, rootMargin: '0px 0px -100px 0px' });

  // Use Cloudinary width/height if available to prevent layout shift
  const aspectRatioStyle = img.width && img.height 
    ? { paddingBottom: `${(img.height / img.width) * 100}%` }
    : {};

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      variants={fadeUpVariant}
      className="mb-8 relative group overflow-hidden bg-[#1A1A1A] rounded-sm cursor-pointer"
      onClick={onClick}
    >
      {img.width && img.height ? (
        <div style={aspectRatioStyle} className="relative w-full">
          <ImageWithFallback
            src={img.image_url}
            alt={img.caption || 'Gallery image'}
            className="absolute top-0 left-0 w-full h-full object-cover transform scale-100 group-hover:scale-105 transition-transform duration-700 ease-in-out"
            collectionName={img.category_name}
            fallbackSrc="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80"
          />
        </div>
      ) : (
        <ImageWithFallback
          src={img.image_url}
          alt={img.caption || 'Gallery image'}
          className="w-full h-auto block transform scale-100 group-hover:scale-105 transition-transform duration-700 ease-in-out"
          collectionName={img.category_name}
          fallbackSrc="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80"
        />
      )}
      
      <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/40 transition-colors duration-500 backdrop-blur-[0px] group-hover:backdrop-blur-[2px] flex items-end p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileHover={{ opacity: 1, y: 0 }}
          className="opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500 w-full flex justify-between items-end"
        >
          <div>
            <p className="text-accent text-xs font-semibold tracking-widest uppercase mb-1">{img.category_name || 'Photography'}</p>
            <h3 className="text-background font-heading text-xl uppercase tracking-wider">{img.caption || 'Untitled'}</h3>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

const SkeletonCard = () => {
  const [height] = useState(() => Math.floor(Math.random() * (400 - 250 + 1) + 250));
  return <div className="mb-8 bg-[#1A1A1A] animate-pulse rounded-sm" style={{ height: `${height}px` }}></div>;
};

const Gallery = () => {
  const [displayedImages, setDisplayedImages] = useState([]);
  const [page, setPage] = useState(1);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  
  const IMAGES_PER_PAGE = 9;

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/categories`);
        setCategories(res.data);
      } catch (err) {
        console.error("Error fetching categories", err);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchImages = async () => {
      setLoading(true);
      try {
        const url = activeCategory === 'All' 
          ? `${import.meta.env.VITE_API_URL}/images?page=1&limit=${IMAGES_PER_PAGE}` 
          : `${import.meta.env.VITE_API_URL}/images/category/${activeCategory}?page=1&limit=${IMAGES_PER_PAGE}`;
        const res = await axios.get(url);
        
        // Task 6: API Validation
        const validImages = res.data.images.filter(img => img && img.image_url && img.cloudinary_public_id && (img.category_id || img.category_name));
        
        // Task 5: Deduplication by cloudinary_public_id
        const uniqueImages = validImages.filter((img, index, self) => 
          index === self.findIndex(i => i.cloudinary_public_id === img.cloudinary_public_id)
        );

        setDisplayedImages(uniqueImages);
        setPage(1);
        setHasMore(1 < res.data.pages);
      } catch (err) {
        console.error("Error fetching images", err);
      } finally {
        setLoading(false);
      }
    };
    fetchImages();
  }, [activeCategory]);

  const fetchMoreData = async () => {
    try {
      const nextPage = page + 1;
      const url = activeCategory === 'All' 
        ? `${import.meta.env.VITE_API_URL}/images?page=${nextPage}&limit=${IMAGES_PER_PAGE}` 
        : `${import.meta.env.VITE_API_URL}/images/category/${activeCategory}?page=${nextPage}&limit=${IMAGES_PER_PAGE}`;
      
      const res = await axios.get(url);
      
      const validImages = res.data.images.filter(img => img && img.image_url && img.cloudinary_public_id && (img.category_id || img.category_name));
      const uniqueImages = validImages.filter((img, index, self) => 
        index === self.findIndex(i => i.cloudinary_public_id === img.cloudinary_public_id)
      );

      const newImages = uniqueImages.filter(img => !displayedImages.some(d => d.cloudinary_public_id === img.cloudinary_public_id));

      setDisplayedImages(prev => [...prev, ...newImages]);
      setPage(nextPage);
      if (nextPage >= res.data.pages) {
        setHasMore(false);
      }
    } catch (err) {
      console.error("Error fetching more images", err);
    }
  };

  const breakpointColumnsObj = {
    default: 3,
    1100: 2,
    700: 2
  };

  const slides = displayedImages.map(img => ({ src: img.image_url, description: img.caption }));

  const currentCategoryName = activeCategory === 'All' 
    ? 'Photography' 
    : categories.find(c => c.id === activeCategory)?.name || 'Photography';

  const handleWhatsAppInquiry = () => {
    const message = encodeURIComponent(`Hi Black and White Stories, I am inquiring about ${currentCategoryName} photography services.`);
    window.open(`https://wa.me/919347581733?text=${message}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-primary pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-16 relative">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl md:text-5xl lg:text-7xl font-heading font-bold text-background mb-6"
          >
            Portfolio
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-gray-400 text-lg font-light tracking-wide max-w-2xl mx-auto mb-8"
          >
            A curated selection of our finest work across weddings, portraits, and corporate events.
          </motion.p>
          
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            onClick={handleWhatsAppInquiry}
            className="inline-flex items-center space-x-2 bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-full font-medium tracking-wide transition-all shadow-lg hover:shadow-green-500/20"
          >
            <MessageCircle size={20} />
            <span>Inquire for {currentCategoryName}</span>
          </motion.button>
        </div>

        {/* Filters */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex flex-wrap justify-center gap-4 mb-16"
        >
          <button
            onClick={() => setActiveCategory('All')}
            className={`px-6 py-2 rounded-full text-sm uppercase tracking-widest transition-all duration-300 ${
              activeCategory === 'All' ? 'bg-accent text-primary font-semibold' : 'text-gray-400 hover:text-background border border-gray-700 hover:border-gray-500'
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-6 py-2 rounded-full text-sm uppercase tracking-widest transition-all duration-300 ${
                activeCategory === cat.id ? 'bg-accent text-primary font-semibold' : 'text-gray-400 hover:text-background border border-gray-700 hover:border-gray-500'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </motion.div>

        {/* Masonry Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            {loading ? (
              <Masonry breakpointCols={breakpointColumnsObj} className="masonry-grid" columnClassName="masonry-grid_column">
                {[1, 2, 3, 4, 5, 6].map(i => <SkeletonCard key={i} />)}
              </Masonry>
            ) : displayedImages.length > 0 ? (
              <InfiniteScroll
                dataLength={displayedImages.length}
                next={fetchMoreData}
                hasMore={hasMore}
                loader={<div className="text-center py-8"><div className="inline-block w-8 h-8 border-2 border-gray-600 border-t-accent rounded-full animate-spin"></div></div>}
                endMessage={
                  <div className="text-center py-12 text-gray-500 tracking-widest text-sm uppercase">
                    — End of Portfolio —
                  </div>
                }
                style={{ overflow: 'hidden' }}
              >
                <Masonry
                  breakpointCols={breakpointColumnsObj}
                  className="masonry-grid"
                  columnClassName="masonry-grid_column"
                >
                  {displayedImages.map((img, index) => (
                    <ImageCard 
                      key={img.id} 
                      img={img} 
                      onClick={() => setLightboxIndex(index)} 
                    />
                  ))}
                </Masonry>
              </InfiniteScroll>
            ) : (
              <div className="text-center py-20 text-gray-500">
                <p>No images found in this category.</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

      </div>

      {lightboxIndex >= 0 && (
        <Lightbox
          index={lightboxIndex}
          slides={slides}
          open={lightboxIndex >= 0}
          close={() => setLightboxIndex(-1)}
          plugins={[Zoom]}
          zoom={{ maxZoomPixelRatio: 3, scrollToZoom: true }}
        />
      )}
    </div>
  );
};

export default Gallery;
