import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { 
  ShoppingCart, 
  FileText, 
  ShieldCheck, 
  AlertTriangle, 
  Truck, 
  Check, 
  Minus, 
  Plus, 
  ArrowLeft,
  Share2,
  Heart,
  Star
} from 'lucide-react';
import { Product } from '@/types/marketplace';
import MedicineImage from '@/components/marketplace/MedicineImage';
import { useCartStore } from '@/store/useCartStore';
import { marketplaceService } from '@/services/marketplaceService';

const ProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const navigate = useNavigate();
  const { addItem } = useCartStore();

  useEffect(() => {
    if (!id) return;
    
    marketplaceService.getProductById(parseInt(id))
      .then(data => {
        if (data) {
          setProduct(data);
        } else {
          toast.error("Product not found");
          navigate('/marketplace-loading');
        }
      })
      .catch(() => toast.error("Failed to load product"))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleQuantityChange = (delta: number) => {
    setQuantity(prev => Math.max(1, Math.min(10, prev + delta)));
  };

  const addToCart = async () => {
    if (!product) return;

    addItem({
      cart_item_id: Date.now(),
      product_id: product.id,
      name: product.name,
      price: product.price,
      quantity: quantity,
      image_url: product.image_url || '',
      is_rx_required: product.is_rx_required,
      subtotal: product.price * quantity
    });
    
    toast.success(`Added ${quantity} ${product.name} to cart`);
  };

  const handlePassportRefill = () => {
    toast.info("Checking Safety Passport records...");
    setTimeout(() => {
      toast.error("No active prescriptions found in your Safety Passport for this item.");
    }, 1500);
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-8 flex items-center justify-center">
      <div className="animate-pulse flex flex-col items-center">
        <div className="h-12 w-12 bg-slate-200 rounded-full mb-4"></div>
        <div className="h-4 w-32 bg-slate-200 rounded"></div>
      </div>
    </div>
  );

  if (!product) return <div>Product not found</div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
      {/* Breadcrumb / Back */}
      <div className="container mx-auto px-4 py-4">
        <Button variant="ghost" onClick={() => navigate('/marketplace-loading')} className="gap-2 pl-0 hover:pl-2 transition-all">
          <ArrowLeft size={16} /> Back to Marketplace
        </Button>
      </div>

      <div className="container mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Image */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-center min-h-[400px]">
            <img 
              src={product.image_url || `https://placehold.co/600x600/e2e8f0/1e293b?text=${product.name.substring(0,3)}`} 
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src = "https://placehold.co/600x600?text=Medicine";
              }}
              className="max-h-[350px] object-contain hover:scale-105 transition-transform duration-300"
            />
          </div>
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white dark:bg-slate-800 rounded-lg p-2 border border-slate-100 dark:border-slate-700 cursor-pointer hover:border-blue-500">
                <img 
                  src={`https://placehold.co/150x150/e2e8f0/1e293b?text=${i}`} 
                  alt="Thumbnail" 
                  className="w-full h-auto rounded"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Details */}
        <div className="space-y-6">
          <div>
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">{product.name}</h1>
                <p className="text-lg text-slate-500 font-medium mt-1">{product.generic_name} {product.strength}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" className="rounded-full">
                  <Share2 size={18} />
                </Button>
                <Button variant="outline" size="icon" className="rounded-full">
                  <Heart size={18} />
                </Button>
              </div>
            </div>
            
            <div className="flex items-center gap-2 mt-4">
              <Badge variant="secondary" className="text-sm font-medium">
                {product.brand || 'Generic'}
              </Badge>
              <Badge variant="outline" className="text-sm font-medium">
                {product.dosage_form}
              </Badge>
              {product.is_rx_required === 1 && (
                <Badge variant="destructive" className="gap-1">
                  <FileText size={12} /> Rx Required
                </Badge>
              )}
              <span className="text-green-600 text-sm font-medium flex items-center gap-1">
                <Check size={14} /> In Stock
              </span>
            </div>
          </div>

          <Separator />

          <div className="flex items-baseline gap-4">
            <span className="text-4xl font-bold text-slate-900 dark:text-slate-50">₹{product.price}</span>
            {product.original_price && (
              <>
                <span className="text-slate-400 line-through text-lg">₹{product.original_price}</span>
                <span className="text-green-600 font-medium">
                  {Math.round(((product.original_price - product.price) / product.original_price) * 100)}% OFF
                </span>
              </>
            )}
          </div>
          <p className="text-xs text-slate-500">Inclusive of all taxes</p>

          {product.rating && (
            <div className="flex items-center gap-2 mt-2">
              <div className="flex items-center bg-green-600 text-white px-2 py-0.5 rounded text-sm font-bold">
                {product.rating} <Star size={12} fill="currentColor" className="ml-1" />
              </div>
              <span className="text-sm text-slate-500 hover:text-blue-600 cursor-pointer underline">
                {product.review_count || 0} Ratings & Reviews
              </span>
            </div>
          )}

          {product.delivery_time && (
            <div className="flex items-center gap-2 mt-4 text-sm text-slate-700 dark:text-slate-300">
              <Truck size={16} className="text-blue-600" />
              <span>Delivery by <span className="font-bold">{product.delivery_time}</span></span>
            </div>
          )}

          {/* Action Card */}
          <Card className="bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700">
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-700 dark:text-slate-300">Quantity</span>
                <div className="flex items-center gap-3 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleQuantityChange(-1)}>
                    <Minus size={14} />
                  </Button>
                  <span className="w-8 text-center font-bold">{quantity}</span>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleQuantityChange(1)}>
                    <Plus size={14} />
                  </Button>
                </div>
              </div>

              {product.is_rx_required === 1 ? (
                 <div className="space-y-3">
                   <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900 p-3 rounded text-sm text-amber-800 dark:text-amber-400 flex gap-2">
                     <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                     <p>A valid prescription is required for this medicine. You can upload it at checkout.</p>
                   </div>
                   <Button className="w-full gap-2" size="lg" onClick={addToCart}>
                     <ShoppingCart size={18} /> Add to Cart
                   </Button>
                   <Button variant="outline" className="w-full gap-2 border-blue-200 text-blue-700 hover:bg-blue-50 dark:border-blue-800 dark:text-blue-400" onClick={handlePassportRefill}>
                     <ShieldCheck size={18} /> Refill from Safety Passport
                   </Button>
                 </div>
              ) : (
                <Button className="w-full gap-2" size="lg" onClick={addToCart}>
                  <ShoppingCart size={18} /> Add to Cart
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Tabs */}
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
              <TabsTrigger value="overview" className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent px-4 py-3">Overview</TabsTrigger>
              <TabsTrigger value="safety" className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent px-4 py-3">Safety Advice</TabsTrigger>
              <TabsTrigger value="alternatives" className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent px-4 py-3">Alternatives</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="pt-4 space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {product.description || `${product.name} is used for the treatment of various conditions. Please consult your doctor for specific usage instructions.`}
                </p>
              </div>

              {product.specifications && (
                <div>
                  <h3 className="font-semibold mb-2">Specifications</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-8 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg">
                    {Object.entries(product.specifications).map(([key, value]) => (
                      <div key={key} className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 last:border-0 pb-2 last:pb-0">
                        <span className="text-slate-500 text-sm">{key}</span>
                        <span className="font-medium text-sm text-right">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-slate-500">Manufacturer</h4>
                  <p className="font-medium">{product.manufacturer || 'Zovida Labs'}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-slate-500">Origin</h4>
                  <p className="font-medium">India</p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="safety" className="pt-4">
               <div className="space-y-4">
                 {Object.entries(product.warnings || {}).map(([key, value]) => (
                   <div key={key} className="flex gap-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                     <div className="shrink-0 text-amber-500">
                       <AlertTriangle size={24} />
                     </div>
                     <div>
                       <h4 className="font-semibold capitalize">{key}</h4>
                       <p className="text-sm text-slate-600 dark:text-slate-300">{value}</p>
                     </div>
                   </div>
                 ))}
               </div>
            </TabsContent>

            <TabsContent value="alternatives" className="pt-4">
              <div className="text-center py-8 text-slate-500">
                <p>No alternatives found for {product.generic_name}</p>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
