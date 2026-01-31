import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { 
  ShoppingBag, 
  ShieldCheck, 
  Tag, 
  ChevronLeft, 
  ChevronRight,
  Truck,
  ScanLine,
  Pill,
  CheckCircle2
} from 'lucide-react';
import { cn } from '@/lib/utils';

// --- Types ---
interface Slide {
  id: number;
  headline: string;
  subtext: string;
  badge: string;
  ctaText: string;
  ctaAction?: () => void;
  accent: string;
  bgGradient: string;
  icon: React.ElementType;
  extraElement?: React.ReactNode;
  textColor: string;
}

// --- Configuration: The 3 Slides ---
const SLIDES: Slide[] = [
  {
    id: 1,
    headline: "Your Pharmacy,\nDelivered in Minutes",
    subtext: "Order from verified local pharmacies. Fast delivery. No middlemen.",
    badge: "FREE DELIVERY",
    ctaText: "Shop Medicines",
    accent: "bg-blue-500",
    bgGradient: "from-blue-600 to-indigo-700",
    icon: Truck,
    textColor: "text-blue-100"
  },
  {
    id: 2,
    headline: "Check Medicine Safety\nBefore You Buy",
    subtext: "Scan prescriptions. Detect risky drug interactions. Share your Medication Safety Passport.",
    badge: "AI + Pharmacist Verified",
    ctaText: "Upload Prescription",
    accent: "bg-teal-500",
    bgGradient: "from-teal-600 to-emerald-700",
    icon: ShieldCheck,
    textColor: "text-teal-100"
  },
  {
    id: 3,
    headline: "Flat 50% Off on\n3 orders",
    subtext: "Free delivery • Verified pharmacies • No hidden charges",
    badge: "LIMITED OFFER",
    ctaText: "Order Now",
    accent: "bg-purple-500",
    bgGradient: "from-blue-600 to-purple-700",
    icon: Tag,
    textColor: "text-purple-100",
    extraElement: (
      <div className="mt-2 inline-flex items-center gap-2 bg-white/20 border border-white/30 backdrop-blur-md px-3 py-1.5 rounded-lg border-dashed">
        <span className="text-xs font-medium text-white/80 uppercase tracking-wide">Code:</span>
        <span className="font-mono font-bold text-white tracking-wider">ZOVIDA50</span>
      </div>
    )
  }
];

// --- Sub-component: Hero Slide ---
const HeroSlide = ({ slide, isActive }: { slide: Slide; isActive: boolean }) => {
  const Icon = slide.icon;
  
  return (
    <div className={cn(
      "absolute inset-0 w-full h-full p-6 md:p-12 flex items-center justify-between overflow-hidden",
      "bg-gradient-to-r", slide.bgGradient
    )}>
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10 bg-[url('/grid.svg')] bg-center pointer-events-none" />
      
      {/* Content Container */}
      <div className="relative z-10 max-w-2xl space-y-6">
        {/* Badge */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm w-fit"
        >
          <CheckCircle2 size={14} className="text-white" />
          <span className="text-xs font-bold text-white uppercase tracking-wider">{slide.badge}</span>
        </motion.div>

        {/* Headline */}
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-3xl md:text-5xl lg:text-6xl font-black text-white leading-[1.1] tracking-tight whitespace-pre-line drop-shadow-sm"
        >
          {slide.headline}
        </motion.h2>

        {/* Subtext */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <p className={cn("text-lg md:text-xl font-medium max-w-lg leading-relaxed opacity-90", slide.textColor)}>
            {slide.subtext}
          </p>
          {slide.extraElement}
        </motion.div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <Button 
            onClick={() => console.log(`Clicked CTA: ${slide.ctaText}`)}
            className="h-12 md:h-14 px-8 rounded-xl bg-white text-slate-900 hover:bg-slate-50 font-bold text-base md:text-lg shadow-lg hover:scale-105 active:scale-95 transition-all duration-200"
          >
            {slide.ctaText}
          </Button>
        </motion.div>
      </div>

      {/* Visual / Icon (Desktop Only) */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.8, rotate: 10 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ delay: 0.3, duration: 0.6, type: "spring" }}
        className="hidden lg:flex relative w-80 h-80 flex-shrink-0 items-center justify-center"
      >
        <div className={cn("absolute inset-0 rounded-full blur-3xl opacity-30 animate-pulse", slide.accent)} />
        <div className="relative z-10 bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-3xl shadow-2xl transform -rotate-6 hover:rotate-0 transition-all duration-500 group">
          <div className="bg-white rounded-2xl p-6 shadow-inner">
            <Icon size={80} className={cn("text-slate-800", slide.accent.replace("bg-", "text-").replace("500", "600"))} />
          </div>
          
          {/* Decorative Floating Element */}
          <div className="absolute -bottom-6 -right-6 bg-white p-4 rounded-2xl shadow-xl animate-bounce" style={{ animationDuration: '3s' }}>
            <ShoppingBag size={24} className="text-slate-900" />
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// --- Main Component ---
const MarketplaceHeroCarousel = () => {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-slide logic
  useEffect(() => {
    if (isPaused) return;
    
    timerRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 5000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused]);

  // Navigation handlers
  const nextSlide = () => setCurrent((prev) => (prev + 1) % SLIDES.length);
  const prevSlide = () => setCurrent((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') nextSlide();
    if (e.key === 'ArrowLeft') prevSlide();
  };

  return (
    <section 
      className="relative w-full mb-8 group outline-none" 
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-label="Promotional Carousel"
    >
      <div className="relative w-full h-[450px] md:h-[400px] overflow-hidden rounded-[2rem] shadow-2xl shadow-slate-200 dark:shadow-slate-900/50 bg-slate-100 dark:bg-slate-800">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="absolute inset-0 w-full h-full"
          >
            <HeroSlide slide={SLIDES[current]} isActive={true} />
          </motion.div>
        </AnimatePresence>

        {/* Navigation Arrows (Visible on Hover) */}
        <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
          <Button
            size="icon"
            variant="secondary"
            className="pointer-events-auto h-10 w-10 rounded-full bg-white/20 backdrop-blur-md hover:bg-white/40 border-none text-white shadow-lg"
            onClick={prevSlide}
            aria-label="Previous Slide"
          >
            <ChevronLeft size={20} />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className="pointer-events-auto h-10 w-10 rounded-full bg-white/20 backdrop-blur-md hover:bg-white/40 border-none text-white shadow-lg"
            onClick={nextSlide}
            aria-label="Next Slide"
          >
            <ChevronRight size={20} />
          </Button>
        </div>

        {/* Dots Indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrent(idx)}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300 shadow-sm",
                current === idx ? "w-8 bg-white" : "w-2 bg-white/40 hover:bg-white/60"
              )}
              aria-label={`Go to slide ${idx + 1}`}
              aria-current={current === idx}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default MarketplaceHeroCarousel;
