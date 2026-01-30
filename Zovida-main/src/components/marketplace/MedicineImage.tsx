import { Product } from '@/types/marketplace';
import { Pill, Tablet, Droplets, Syringe, Salad, Circle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface MedicineImageProps {
  product: Product;
  className?: string;
}

const MedicineImage = ({ product, className }: MedicineImageProps) => {
  const [imageError, setImageError] = useState(false);

  // Helper to get icon based on dosage form
  const getIcon = () => {
    const form = product.dosage_form?.toLowerCase() || '';
    if (form.includes('tablet') || form.includes('capsule')) return <Pill className="w-8 h-8 opacity-50" />;
    if (form.includes('syrup') || form.includes('liquid')) return <Droplets className="w-8 h-8 opacity-50" />;
    if (form.includes('injection')) return <Syringe className="w-8 h-8 opacity-50" />;
    if (form.includes('cream') || form.includes('ointment')) return <Circle className="w-8 h-8 opacity-50" />;
    if (form.includes('ayurveda')) return <Salad className="w-8 h-8 opacity-50" />;
    return <Tablet className="w-8 h-8 opacity-50" />;
  };

  // Helper to get gradient color based on category/form
  const getGradient = () => {
    const form = product.dosage_form?.toLowerCase() || '';
    if (form.includes('syrup')) return "bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/40 dark:to-orange-900/40 text-amber-600 dark:text-amber-400";
    if (form.includes('injection')) return "bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900/40 dark:to-cyan-900/40 text-blue-600 dark:text-blue-400";
    if (form.includes('ayurveda')) return "bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/40 dark:to-emerald-900/40 text-green-600 dark:text-green-400";
    return "bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 text-slate-500 dark:text-slate-400";
  };

  // Render Image if available and no error
  if (product.image_url && !imageError) {
    return (
      <div className={cn("relative aspect-square overflow-hidden bg-white dark:bg-slate-950", className)}>
        <img 
          src={product.image_url} 
          alt={product.name}
          onError={() => setImageError(true)}
          className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal p-4 hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      </div>
    );
  }

  // Render Fallback
  return (
    <div className={cn("relative aspect-square flex flex-col items-center justify-center p-4 text-center", getGradient(), className)}>
      <div className="mb-2 p-3 bg-white/50 dark:bg-black/20 rounded-full backdrop-blur-sm shadow-sm">
        {getIcon()}
      </div>
      
      <div className="space-y-1 max-w-full">
        <h3 className="font-bold text-sm leading-tight line-clamp-2 px-2">
          {product.name}
        </h3>
        {product.generic_name && (
          <p className="text-[10px] font-medium opacity-70 line-clamp-1 px-2 uppercase tracking-wide">
            {product.generic_name}
          </p>
        )}
        {product.dosage_form && (
          <span className="inline-block text-[9px] px-1.5 py-0.5 bg-white/60 dark:bg-black/30 rounded-full mt-1 font-semibold uppercase tracking-wider">
            {product.dosage_form}
          </span>
        )}
      </div>
    </div>
  );
};

export default MedicineImage;
