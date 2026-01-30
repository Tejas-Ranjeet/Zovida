import { motion } from 'framer-motion';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const PharmacyLogo = ({ size = 'md', className = "" }: LogoProps) => {
  const sizes = {
    sm: 24,
    md: 40,
    lg: 64,
    xl: 96
  };

  const dim = sizes[size];

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 10 }}
        className="relative"
      >
        <svg
          width={dim}
          height={dim}
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="pharm-gradient" x1="0" y1="0" x2="40" y2="40">
              <stop stopColor="#059669" />
              <stop offset="1" stopColor="#34D399" />
            </linearGradient>
          </defs>
          
          {/* Mortar Base */}
          <path
            d="M8 14H32V18C32 24.6274 26.6274 30 20 30C13.3726 30 8 24.6274 8 18V14Z"
            fill="url(#pharm-gradient)"
            fillOpacity="0.2"
            stroke="url(#pharm-gradient)"
            strokeWidth="2.5"
          />
          
          {/* Pestle */}
          <motion.path
            d="M26 8L20 22"
            stroke="#059669"
            strokeWidth="3"
            strokeLinecap="round"
            initial={{ y: -5 }}
            animate={{ y: 0 }}
            transition={{ duration: 1, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
          />

          {/* Leaf Accent */}
          <motion.path
            d="M26 8C26 8 30 4 34 8C38 12 34 16 26 14"
            fill="#10B981"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5 }}
          />
          
          {/* Cross Badge */}
          <rect x="16" y="16" width="8" height="8" rx="1" fill="white" />
          <path d="M20 18V24M17 21H23" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </motion.div>
      <div className="flex flex-col">
        <span className={`font-bold tracking-tight text-emerald-700 dark:text-emerald-400 ${size === 'sm' ? 'text-sm' : size === 'md' ? 'text-xl' : 'text-3xl'}`}>
          Zovida<span className="font-light">Pharma</span>
        </span>
      </div>
    </div>
  );
};
