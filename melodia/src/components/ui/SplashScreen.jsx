import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const SplashScreen = ({ onComplete }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Transition out after 2.5 seconds
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onComplete, 800); // Wait for exit animation to complete
    }, 2500);

    return () => clearTimeout(timer);
  }, [onComplete]);

  const handleInteraction = () => {
    setIsVisible(false);
    setTimeout(onComplete, 800);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          onClick={handleInteraction}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white/95 dark:bg-dark-bg/95 backdrop-blur-sm cursor-pointer"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0, filter: "blur(10px)" }}
            animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="flex flex-col items-center"
          >
            {/* Enlarged Logo Icon */}
            <div className="relative flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 shrink-0 mb-6 sm:mb-8">
              <div className="absolute inset-0 bg-brand-500/40 blur-xl rounded-full animate-pulse-slow"></div>
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-brand-600 to-orange-400 p-[3px] shadow-2xl">
                <div className="w-full h-full rounded-full bg-white dark:bg-black/90 flex items-center justify-center gap-[3px] sm:gap-[4px] overflow-hidden p-[12px] sm:p-[14px]">
                  <div className="w-1.5 sm:w-2 h-full bg-brand-500 rounded-full animate-soundwave-1 origin-center" />
                  <div className="w-1.5 sm:w-2 h-full bg-orange-400 rounded-full animate-soundwave-2 origin-center" />
                  <div className="w-1.5 sm:w-2 h-full bg-brand-500 rounded-full animate-soundwave-3 origin-center" />
                  <div className="w-1.5 sm:w-2 h-full bg-brand-600 rounded-full animate-soundwave-4 origin-center" />
                </div>
              </div>
            </div>

            {/* Brand Text */}
            <motion.h1 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="font-display text-4xl sm:text-6xl font-bold text-gray-900 dark:text-white whitespace-nowrap mb-4"
            >
              Just<span className="text-gradient">Soulful</span>Store
            </motion.h1>

            {/* Tagline */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.8 }}
              className="text-gray-500 dark:text-gray-400 text-sm sm:text-base uppercase tracking-[0.2em] font-body font-bold mt-2"
            >
              Find Your Soulful Instrument
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SplashScreen;
