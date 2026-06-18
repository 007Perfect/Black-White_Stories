import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Loader = ({ onComplete }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onComplete, 1000); // Wait for shutter animation to finish
    }, 2000); // 2 seconds of loading

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden">
          {/* Top Shutter */}
          <motion.div
            initial={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            className="absolute top-0 left-0 w-full h-[50vh] bg-primary flex items-end justify-center pb-2"
          >
            <motion.h1 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="text-4xl md:text-6xl font-heading font-bold text-background tracking-widest uppercase"
            >
              Black & White<span className="text-accent">.</span>
            </motion.h1>
          </motion.div>

          {/* Bottom Shutter */}
          <motion.div
            initial={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            className="absolute bottom-0 left-0 w-full h-[50vh] bg-primary flex items-start justify-center pt-2"
          >
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="text-sm md:text-lg text-gray-400 font-light tracking-[0.2em] uppercase mt-4"
            >
              Stories
            </motion.p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Loader;
