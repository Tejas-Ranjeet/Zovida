import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ZovidaLogo from '@/components/ZovidaLogo';

interface FullScreenLoaderProps {
  loadingText?: string;
  subTexts?: string[];
}

const FullScreenLoader: React.FC<FullScreenLoaderProps> = ({ 
  loadingText = "Loading Marketplace",
  subTexts = ["Finding nearby pharmacies", "Checking medicine availability", "Verifying prices"]
}) => {
  const [currentSubTextIndex, setCurrentSubTextIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSubTextIndex((prev) => (prev + 1) % subTexts.length);
    }, 2000); // Rotate every 2 seconds

    return () => clearInterval(interval);
  }, [subTexts]);

  return (
    <div className="fixed inset-0 bg-[#0B1120] z-50 flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Background Ambient Glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[120px] animate-pulse pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px] animate-pulse delay-1000 pointer-events-none" />
      <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
      
      <div className="flex flex-col items-center max-w-md w-full text-center space-y-12 relative z-10">
        
        {/* Logo Section */}
        <div className="relative">
          {/* Outer glow ring */}
          <div className="absolute inset-0 bg-blue-500/30 rounded-full blur-3xl animate-pulse"></div>
          
          <motion.div
             initial={{ scale: 0.8, opacity: 0 }}
             animate={{ scale: 1, opacity: 1 }}
             transition={{ duration: 0.8, type: "spring" }}
             className="relative"
          >
             <ZovidaLogo size="xl" showText={false} className="drop-shadow-[0_0_25px_rgba(59,130,246,0.6)]" />
          </motion.div>
        </div>

        {/* Text Content */}
        <div className="space-y-6 w-full">
          <motion.h2 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-3xl font-bold tracking-tight text-white drop-shadow-lg"
          >
            {loadingText}
          </motion.h2>
          
          <div className="h-8 relative w-full flex justify-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={currentSubTextIndex}
                initial={{ opacity: 0, y: 15, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -15, filter: "blur(8px)" }}
                transition={{ duration: 0.4 }}
                className="text-blue-200/90 font-medium text-lg tracking-wide absolute w-full"
              >
                {subTexts[currentSubTextIndex]}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>

        {/* Premium Progress Bar */}
        <div className="w-64 h-1.5 bg-slate-800/80 rounded-full overflow-hidden backdrop-blur-md border border-slate-700/50 shadow-inner">
          <motion.div 
            className="h-full bg-gradient-to-r from-blue-400 via-indigo-400 to-blue-400"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 2.5, ease: "easeInOut" }}
            style={{
                boxShadow: "0 0 15px rgba(59, 130, 246, 0.8)"
            }}
          />
        </div>
      </div>
      
      {/* Bottom Branding */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }}
        transition={{ delay: 1 }}
        className="absolute bottom-10 flex flex-col items-center gap-2"
      >
        <div className="text-slate-500 text-[10px] tracking-[0.3em] font-light uppercase">
          Powered by
        </div>
        <div className="text-slate-400 text-xs font-semibold tracking-widest uppercase">
          True Zovida Intelligence
        </div>
      </motion.div>
    </div>
  );
};

export default FullScreenLoader;
