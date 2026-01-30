import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, ArrowRight, Minus, Plus, ShoppingBag, Tag, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useCartStore } from '@/store/useCartStore';
import MedicineImage from '@/components/marketplace/MedicineImage';
import { Product } from '@/types/marketplace';

const CartPage = () => {
  const { items, total, updateQuantity, removeItem, applyCoupon, removeCoupon, couponCode, discountAmount } = useCartStore();
  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState('');

  const hasRxItems = items.some(item => item.is_rx_required === 1);

  const handleQuantityChange = (productId: number, newQty: number) => {
    if (newQty < 1) return;
    updateQuantity(productId, newQty);
  };

  const handleRemove = (productId: number) => {
    removeItem(productId);
    toast.success("Item removed from cart");
  };

  const handleApplyCoupon = () => {
    if (!couponInput.trim()) return;
    const success = applyCoupon(couponInput);
    if (success) {
      toast.success("Coupon applied successfully!");
      setCouponInput('');
    } else {
      toast.error("Invalid coupon code");
    }
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
    toast.success("Coupon removed");
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20 font-sans">
      <div className="container mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/marketplace-loading')} 
            className="gap-2 pl-0 hover:bg-transparent hover:text-primary transition-colors text-slate-500 hover:no-underline"
          >
            <ArrowRight className="h-4 w-4 rotate-180" />
            Back to Marketplace
          </Button>
        </div>
        <h1 className="text-3xl font-black tracking-tight mb-8 text-slate-900 dark:text-white flex items-center gap-3">
          <ShoppingBag className="h-8 w-8" />
          My Cart
        </h1>
        
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-6 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-full">
              <ShoppingBag className="h-12 w-12 text-slate-400" />
            </div>
            <div className="max-w-xs space-y-2">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Your cart is empty</h3>
              <p className="text-slate-500 dark:text-slate-400">Looks like you haven't added any medicines yet.</p>
            </div>
            <Button size="lg" onClick={() => navigate('/marketplace-loading')} className="gap-2">
              Start Shopping <ArrowRight size={16} />
            </Button>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <Card key={item.cart_item_id} className="overflow-hidden border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-200 rounded-2xl group">
                  <CardContent className="p-4 flex gap-4 sm:gap-6 items-center">
                    <div className="h-28 w-28 shrink-0 bg-white dark:bg-slate-900 rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800 p-2 group-hover:border-primary/20 transition-colors">
                       <MedicineImage 
                        product={{ 
                          ...item, 
                          id: item.product_id, 
                          dosage_form: item.name.split(' ').pop() || 'Tablet' 
                        } as Product} 
                        className="w-full h-full object-contain"
                      />
                    </div>
                    
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <h3 className="font-bold text-lg truncate text-slate-900 dark:text-white group-hover:text-primary transition-colors">{item.name}</h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400">Pack of {item.quantity}</p>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                          onClick={() => handleRemove(item.product_id)}
                        >
                          <Trash2 size={18} />
                        </Button>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white">₹{item.price.toFixed(2)}</span>
                        {item.is_rx_required === 1 && (
                          <span className="text-[10px] font-bold text-red-600 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-full border border-red-100 dark:border-red-900/30 flex items-center gap-1">
                            Rx Required
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 shadow-sm text-slate-600 hover:text-slate-900" 
                            onClick={() => handleQuantityChange(item.product_id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                          >
                            <Minus size={14} />
                          </Button>
                          <span className="w-10 text-center font-bold text-sm tabular-nums">{item.quantity}</span>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 shadow-sm text-slate-600 hover:text-slate-900" 
                            onClick={() => handleQuantityChange(item.product_id, item.quantity + 1)}
                          >
                            <Plus size={14} />
                          </Button>
                        </div>
                        <p className="font-bold text-xl text-primary">₹{item.subtotal.toFixed(2)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <div className="lg:col-span-1">
              <Card className="sticky top-24 border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/50 dark:shadow-none rounded-2xl overflow-hidden">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 border-b border-slate-100 dark:border-slate-800">
                  <CardTitle className="text-xl">Order Summary</CardTitle>
                  <p className="text-sm text-slate-500 mt-1">Review your order details</p>
                </div>
                <CardContent className="space-y-4 pt-6">
                  <div className="space-y-3">
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Subtotal ({items.length} items)</span>
                      <span className="font-medium text-slate-900 dark:text-white">₹{total.toFixed(2)}</span>
                    </div>
                    
                    {couponCode ? (
                       <div className="flex justify-between text-green-600 font-medium">
                          <span className="flex items-center gap-1">
                             <Tag size={14} /> Coupon ({couponCode})
                          </span>
                          <span>-₹{discountAmount.toFixed(2)}</span>
                       </div>
                    ) : (
                      <div className="flex justify-between text-green-600 font-medium">
                        <span>Savings</span>
                        <span>-₹0</span>
                      </div>
                    )}
                    
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Delivery Fee</span>
                      <span className="text-xs text-slate-400 italic">Calculated at checkout</span>
                    </div>
                  </div>

                  {/* Coupon Input Section */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                     {couponCode ? (
                        <div className="bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-900/30 rounded-lg p-3 flex justify-between items-center">
                           <div className="flex items-center gap-2 text-green-700 dark:text-green-400 font-medium text-sm">
                              <Tag size={16} />
                              <span>Coupon <b>{couponCode}</b> applied</span>
                           </div>
                           <Button 
                             variant="ghost" 
                             size="sm" 
                             className="h-6 w-6 p-0 hover:bg-green-100 dark:hover:bg-green-900/40 text-green-600"
                             onClick={handleRemoveCoupon}
                           >
                              <X size={14} />
                           </Button>
                        </div>
                     ) : (
                        <div className="flex gap-2">
                           <Input 
                              placeholder="Coupon Code" 
                              value={couponInput}
                              onChange={(e) => setCouponInput(e.target.value)}
                              className="h-10 bg-white dark:bg-slate-900"
                           />
                           <Button variant="outline" onClick={handleApplyCoupon}>Apply</Button>
                        </div>
                     )}
                  </div>
                  
                  <div className="border-t border-dashed border-slate-200 dark:border-slate-700 pt-4 mt-4">
                    <div className="flex justify-between items-end">
                      <span className="text-lg font-bold text-slate-900 dark:text-white">Total</span>
                      <span className="text-2xl font-black text-primary">₹{(total - discountAmount).toFixed(2)}</span>
                    </div>
                    <p className="text-xs text-right text-slate-400 mt-1">Including all taxes</p>
                  </div>
                </CardContent>
                <CardFooter className="flex-col gap-4 p-6 bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800">
                  <Button className="w-full gap-2 text-base h-14 rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all" size="lg" onClick={() => navigate('/checkout')}>
                    Proceed to Checkout <ArrowRight size={18} />
                  </Button>
                  <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                    <div className="h-1 w-1 rounded-full bg-green-500"></div>
                    Secure Transaction
                  </div>
                </CardFooter>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
