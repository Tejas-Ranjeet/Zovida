import { Link } from 'react-router-dom';
import { Star, Clock, Plus, Minus, FileText, ShoppingCart, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Product } from '@/types/marketplace';
import MedicineImage from './MedicineImage';
import { useCartStore } from '@/store/useCartStore';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from 'react-i18next';

interface ProductCardProps {
  product: Product;
  loading?: boolean;
}

const ProductCard = ({ product, loading }: ProductCardProps) => {
  const { t } = useTranslation();
  const { items, addItem, updateQuantity, removeItem } = useCartStore();
  
  if (loading) {
    return (
      <Card className="h-full border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="aspect-square bg-slate-100 dark:bg-slate-900 animate-pulse" />
        <CardContent className="p-4 space-y-3">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
          <div className="flex justify-between pt-2">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-5 w-1/4" />
          </div>
        </CardContent>
        <CardFooter className="p-4 pt-0">
          <Skeleton className="h-10 w-full rounded-md" />
        </CardFooter>
      </Card>
    );
  }

  const cartItem = items.find(item => item.product_id === product.id || item.name === product.name);
  const quantity = cartItem?.quantity || 0;
  const isRx = product.is_rx_required === 1;
  const discount = product.original_price ? Math.round(((product.original_price - product.price) / product.original_price) * 100) : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    addItem({
      cart_item_id: Date.now(),
      product_id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image_url: product.image_url || '',
      is_rx_required: product.is_rx_required,
      subtotal: product.price
    });
    toast.success(`${t('product.added_cart')}: ${product.name}`);
  };

  const handleUpdateQuantity = (e: React.MouseEvent, delta: number) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!cartItem) return;

    const newQty = quantity + delta;
    if (newQty <= 0) {
      removeItem(product.id);
      toast.info("Removed from cart");
    } else {
      updateQuantity(product.id, newQty);
    }
  };

  return (
    <Card className="group h-full flex flex-col border-slate-200 dark:border-slate-800 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden bg-white dark:bg-slate-950">
      <Link to={`/marketplace/product/${product.id}`} className="relative block">
        {/* Badges */}
        <div className="absolute top-2 left-2 z-10 flex flex-col gap-1.5">
          {isRx && (
            <Badge variant="destructive" className="bg-red-500/90 hover:bg-red-600 backdrop-blur-sm shadow-sm text-[10px] px-2 py-0.5 h-auto">
              {t('product.rx_required')}
            </Badge>
          )}
          {product.is_bestseller && (
            <Badge variant="secondary" className="bg-amber-400/90 text-amber-950 backdrop-blur-sm shadow-sm text-[10px] px-2 py-0.5 h-auto font-bold">
              {t('product.bestseller')}
            </Badge>
          )}
          {discount > 0 && (
            <Badge className="bg-green-600/90 hover:bg-green-700 backdrop-blur-sm shadow-sm text-[10px] px-2 py-0.5 h-auto">
              {discount}{t('product.off')}
            </Badge>
          )}
        </div>
        
        <MedicineImage product={product} />
      </Link>

      <CardContent className="p-4 flex-grow flex flex-col gap-1.5 relative">
        <div className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate flex items-center gap-1">
          {product.brand || product.manufacturer}
          {product.eta && product.is_deliverable !== false && (
            <span className="ml-auto text-[10px] flex items-center gap-0.5 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-1.5 py-0.5 rounded-full">
              <Clock size={10} /> {product.eta}
            </span>
          )}
        </div>
        
        <div className="flex justify-between items-start gap-2">
          <Link to={`/marketplace/product/${product.id}`} className="group-hover:text-blue-600 transition-colors">
            <h3 className="font-bold text-slate-900 dark:text-white leading-tight line-clamp-2" title={product.name}>
              {product.name}
            </h3>
          </Link>
          {product.rating && (
            <div className="flex items-center gap-1 bg-green-100 dark:bg-green-900/30 px-1.5 py-0.5 rounded text-[10px] font-bold text-green-700 dark:text-green-400 shrink-0">
              {product.rating} <Star size={8} fill="currentColor" />
            </div>
          )}
        </div>

        <div className="space-y-0.5">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">
            {product.generic_name}
          </p>
          <p className="text-[10px] text-slate-400 uppercase tracking-wider truncate">
            {product.manufacturer}
          </p>
        </div>

        <div className="mt-auto pt-3 flex items-end justify-between">
          <div>
            {product.original_price && (
               <p className="text-xs text-slate-400 line-through">₹{product.original_price}</p>
            )}
            <p className="text-lg font-black text-slate-900 dark:text-white">
              ₹{product.price}
            </p>
          </div>
          
          {product.delivery_time && (
            <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full">
              <Clock size={10} />
              <span>{product.delivery_time}</span>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        {quantity > 0 ? (
          <div className="flex items-center justify-between w-full bg-slate-100 dark:bg-slate-900 rounded-lg p-1">
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 hover:text-slate-900"
              onClick={(e) => handleUpdateQuantity(e, -1)}
            >
              <Minus size={14} />
            </Button>
            <span className="font-bold text-sm text-slate-900 dark:text-white w-8 text-center">{quantity}</span>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 hover:text-slate-900"
              onClick={(e) => handleUpdateQuantity(e, 1)}
            >
              <Plus size={14} />
            </Button>
          </div>
        ) : (
          <Button 
            className={`w-full font-semibold shadow-sm ${
              isRx 
                ? "bg-indigo-600 hover:bg-indigo-700 text-white" 
                : "bg-blue-600 hover:bg-blue-700 text-white"
            }`}
            onClick={handleAddToCart}
          >
            {isRx ? (
              <>
                <Upload size={16} className="mr-2" /> {t('product.upload_rx')}
              </>
            ) : (
              <>
                <ShoppingCart size={16} className="mr-2" /> {t('product.add_to_cart')}
              </>
            )}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default ProductCard;
