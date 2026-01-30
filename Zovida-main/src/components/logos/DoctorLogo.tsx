import { motion } from 'framer-motion';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const DoctorLogo = ({ size = 'md', className = "" }: LogoProps) => {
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
        initial={{ rotate: -10, opacity: 0 }}
        animate={{ rotate: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="relative"
      >
        <svg
          width={dim}
          height={dim}
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Stethoscope Shape */}
          <motion.path
            d="M20 8V12C20 16.4183 16.4183 20 12 20C7.58172 20 4 16.4183 4 12V8"
            stroke="#4F46E5"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1 }}
          />
          <motion.path
            d="M20 12V24C20 28.4183 23.5817 32 28 32H32"
            stroke="#4F46E5"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
          />
          <circle cx="34" cy="32" r="4" fill="#4F46E5" />
          <circle cx="4" cy="8" r="2" fill="#818CF8" />
          <circle cx="20" cy="8" r="2" fill="#818CF8" />
          
          {/* Heart Beat Line overlay */}
          <motion.path
             d="M10 26L14 20L18 30L22 24"
             stroke="#EC4899"
             strokeWidth="2"
             strokeLinecap="round"
             strokeLinejoin="round"
             initial={{ pathLength: 0, opacity: 0 }}
             animate={{ pathLength: 1, opacity: 1 }}
             transition={{ duration: 0.8, delay: 0.8 }}
          />
        </svg>
      </motion.div>
      <div className="flex flex-col">
        <span className={`font-bold tracking-tight text-indigo-700 dark:text-indigo-400 ${size === 'sm' ? 'text-sm' : size === 'md' ? 'text-xl' : 'text-3xl'}`}>
          Zovida<span className="font-light">Doctors</span>
        </span>
      </div>
    </div>
  );
};
