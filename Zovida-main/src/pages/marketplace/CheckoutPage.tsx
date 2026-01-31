import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useCartStore } from '@/store/useCartStore';
import { DeliveryOptions } from '@/components/marketplace/DeliveryOptions';
import { PharmacySelection } from '@/components/marketplace/PharmacySelection';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { marketplaceService } from '@/services/marketplaceService';
import { OrderRequest } from '@/types/marketplace';
import { MapPin, ArrowLeft, ShieldCheck, Truck, Store, FileText, CreditCard, ShoppingBag } from 'lucide-react';

import { endpoints } from '@/lib/api';

// Initialize Stripe outside component to avoid recreating object on renders
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || "pk_test_1234567890").catch((err) => {
  console.warn("Failed to load Stripe:", err);
  return null;
});

const CheckoutForm = () => {
  const [address, setAddress] = useState('');
  const [rxFile, setRxFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const { items, total, setCart, deliveryOption, selectedSlot, pharmacyId, discountAmount, couponCode } = useCartStore();
  const navigate = useNavigate();
  const stripe = useStripe();
  const elements = useElements();
  const [clientSecret, setClientSecret] = useState('');
  const [paymentError, setPaymentError] = useState('');
  
  // Use logged in user ID
  const userId = localStorage.getItem('zovida_user_id') || '1';

  const hasRxItems = items.some(item => item.is_rx_required === 1);
  const finalTotal = total - discountAmount + (deliveryOption?.fee || 0);

  // Fetch PaymentIntent when total changes
  useEffect(() => {
    const fetchPaymentIntent = async () => {
      if (finalTotal <= 0) return;
      try {
        const response = await fetch(endpoints.payments.createIntent, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                amount: Math.round(finalTotal * 100), 
                currency: 'inr',
                metadata: { userId, itemsCount: items.length } 
            })
        });
        const data = await response.json();
        if (data.client_secret) {
            setClientSecret(data.client_secret);
        }
      } catch (err) {
        console.error("Failed to create payment intent", err);
      }
    };
    const timeout = setTimeout(fetchPaymentIntent, 500); // Debounce
    return () => clearTimeout(timeout);
  }, [finalTotal, items.length]);

  useEffect(() => {
    // In a real app, we would sync with server here. 
    // For MVP/Demo, we rely on the persisted Zustand store.
    if (items.length === 0) {
       // Optional: Navigate back if empty?
       // navigate('/marketplace');
    }

    // Get user location for routing
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          console.log("Got user location:", position.coords);
        },
        (error) => {
          console.log("Geolocation error:", error);
        }
      );
    }
  }, [items, navigate]);

  const handlePlaceOrder = async () => {
    if (!stripe || !elements) {
      return;
    }

    if (!address) {
      toast.error("Please enter shipping address");
      return;
    }
    if (hasRxItems && !rxFile) {
      toast.error("Prescription upload is required for these medicines");
      return;
    }
    if (!deliveryOption) {
      toast.error("Please select a delivery option");
      return;
    }

    setLoading(true);
    try {
      // 1. Upload Rx if exists
      let rxUrl = null;
      if (rxFile) {
        const formData = new FormData();
        formData.append('file', rxFile);
        
        try {
            const uploadResponse = await fetch(endpoints.prescriptions.upload, {
                method: 'POST',
                body: formData
            });
            const uploadData = await uploadResponse.json();
            rxUrl = uploadData.url;
            toast.success("Prescription uploaded successfully");
        } catch (uploadError) {
            console.error("Rx upload failed:", uploadError);
            toast.error("Failed to upload prescription");
            setLoading(false);
            return;
        }
      }

      // 2. Confirm Payment via Stripe
      let paymentId = "";
      
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) throw new Error("Card element not found");

      // Use clientSecret if available (Real Mode), else fallback to createPaymentMethod (Demo/Mock Mode)
      if (clientSecret) {
          const result = await stripe.confirmCardPayment(clientSecret, {
            payment_method: {
                card: cardElement,
                billing_details: {
                    name: 'Zovida Customer',
                    address: { line1: address }
                }
            }
          });

          if (result.error) {
            throw new Error(result.error.message || "Payment failed");
          }
          
          if (result.paymentIntent?.status === 'succeeded') {
             paymentId = result.paymentIntent.id;
          } else {
             throw new Error(`Payment status: ${result.paymentIntent?.status}`);
          }
      } else {
          // Fallback for when backend Stripe key is missing or invalid (Demo Mode)
          console.warn("Using fallback payment method (Demo Mode)");
          const { error, paymentMethod } = await stripe.createPaymentMethod({
            type: 'card',
            card: cardElement,
          });
          if (error) throw new Error(error.message);
          paymentId = "pi_mock_" + paymentMethod?.id;
          // Simulate network delay
          await new Promise(resolve => setTimeout(resolve, 1000));
      }

      const slotParts = selectedSlot ? selectedSlot.split('-') : [null, null];
      // Note: Assuming today's date for simplicity in MVP demo
      const today = new Date().toISOString().split('T')[0];
      
      const orderData: OrderRequest = {
        user_id: parseInt(userId),
        pharmacy_id: pharmacyId || undefined, // Use selected pharmacy if available
        items: items.map(i => ({ product_id: i.product_id, quantity: i.quantity })),
        total_amount: finalTotal, // Backend recalculates, but we send it for reference
        coupon_code: couponCode || undefined,
        address: address,
        payment_intent_id: paymentId,
        prescription_url: rxUrl || undefined,
        delivery_type: deliveryOption.type,
        delivery_slot_start: slotParts[0] ? `${today}T${slotParts[0]}:00` : undefined,
        delivery_slot_end: slotParts[1] ? `${today}T${slotParts[1]}:00` : undefined,
        delivery_fee: deliveryOption.fee,
        eta_min_minutes: deliveryOption.eta_min_minutes,
        eta_max_minutes: deliveryOption.eta_max_minutes,
        delivery_notes: "",
        user_lat: userLocation?.lat,
        user_lng: userLocation?.lng
      };

      // 3. Create Order via Service
      const result = await marketplaceService.createOrder(orderData);
      
      toast.success("Order placed successfully!");
      
      // Clear cart
      setCart({ id: 0, items: [], total: 0 });
      
      navigate(`/marketplace/order-success/${result.order_id}`);

    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 pb-24">
      <div className="mb-6">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/cart')} 
          className="gap-2 pl-0 hover:bg-transparent hover:text-primary transition-colors text-slate-500 hover:no-underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Cart
        </Button>
      </div>

      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <ShieldCheck className="h-8 w-8 text-primary" />
          Secure Checkout
        </h1>
        <div className="hidden md:flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="text-primary flex items-center gap-1"><MapPin size={14}/> Shipping</span>
          <div className="w-8 h-[1px] bg-slate-300"></div>
          <span className="text-primary flex items-center gap-1"><CreditCard size={14}/> Payment</span>
          <div className="w-8 h-[1px] bg-slate-300"></div>
          <span className="flex items-center gap-1"><ShieldCheck size={14}/> Confirm</span>
        </div>
      </div>
      
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          
          {/* Step 1: Shipping Address */}
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-bold">1</div>
                Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <Label>Full Delivery Address</Label>
                <Textarea 
                  placeholder="Street, City, Zip Code, Landmark..." 
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="min-h-[100px] resize-none focus-visible:ring-primary"
                />
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <MapPin size={12} /> We'll deliver to this address
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Step 2: Delivery Options */}
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <div className="h-8 w-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-sm font-bold">2</div>
                Delivery Method
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <DeliveryOptions userLocation={userLocation} />
            </CardContent>
          </Card>

          {/* Step 3: Pharmacy Selection */}
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <div className="h-8 w-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-sm font-bold">3</div>
                Select Pharmacy
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <PharmacySelection />
            </CardContent>
          </Card>

          {/* Step 4: Prescription (Conditional) */}
          {hasRxItems && (
            <Card className="border-amber-200 bg-amber-50/30 dark:bg-amber-900/10 dark:border-amber-900 shadow-sm overflow-hidden">
              <CardHeader className="bg-amber-50/50 dark:bg-amber-900/20 border-b border-amber-100 dark:border-amber-800 pb-4">
                <CardTitle className="flex items-center gap-2 text-lg text-amber-800 dark:text-amber-500">
                  <div className="h-8 w-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-sm font-bold">4</div>
                  Prescription Required
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-lg border border-amber-100 dark:border-amber-800">
                    <Label className="mb-2 block">Upload Prescription</Label>
                    <Input 
                      type="file" 
                      accept="image/*,.pdf"
                      onChange={(e) => setRxFile(e.target.files?.[0] || null)}
                      className="cursor-pointer file:text-primary file:font-semibold"
                    />
                    <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                      <FileText size={12} /> Required for: {items.filter(i => i.is_rx_required).map(i => i.name).join(", ")}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 5: Payment */}
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <div className="h-8 w-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-sm font-bold">5</div>
                Payment Details
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="p-4 border rounded-xl bg-white dark:bg-slate-900 shadow-sm">
                <CardElement options={{
                  style: {
                    base: {
                      fontSize: '16px',
                      color: '#424770',
                      '::placeholder': {
                        color: '#aab7c4',
                      },
                      iconColor: '#666',
                    },
                    invalid: {
                      color: '#9e2146',
                    },
                  },
                }} />
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                 <ShieldCheck size={14} className="text-green-500" />
                 Your payment information is encrypted and secure.
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Summary */}
        <div className="lg:col-span-1">
           <Card className="sticky top-24 border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/50 dark:shadow-none rounded-2xl overflow-hidden">
             <div className="bg-slate-900 text-white p-6">
               <CardTitle className="text-xl flex items-center gap-2">
                 <ShoppingBag size={20} /> Order Summary
               </CardTitle>
             </div>
             
             <CardContent className="space-y-6 pt-6">
               {/* Mini Items List */}
               <div className="space-y-3 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                 {items.map(item => (
                   <div key={item.cart_item_id} className="flex justify-between items-start text-sm">
                     <div className="flex-1">
                       <p className="font-medium text-slate-900 dark:text-white truncate">{item.name}</p>
                       <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                     </div>
                     <span className="font-semibold">₹{item.subtotal.toFixed(2)}</span>
                   </div>
                 ))}
               </div>
               
               <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3">
                 <div className="flex justify-between text-slate-600 dark:text-slate-400">
                   <span>Subtotal</span>
                   <span>₹{total.toFixed(2)}</span>
                 </div>
                 
                 {couponCode && (
                    <div className="flex justify-between text-green-600 font-medium">
                      <span>Discount ({couponCode})</span>
                      <span>-₹{discountAmount.toFixed(2)}</span>
                    </div>
                 )}

                 <div className="flex justify-between text-slate-600 dark:text-slate-400">
                   <span>Delivery Fee</span>
                   <span className={deliveryOption?.fee === 0 ? "text-green-600 font-bold" : ""}>
                     {deliveryOption ? (deliveryOption.fee === 0 ? "FREE" : `₹${deliveryOption.fee.toFixed(2)}`) : "-"}
                   </span>
                 </div>
                 
                 <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-800">
                   <span className="font-bold text-lg">Total to Pay</span>
                   <span className="font-black text-2xl text-primary">₹{finalTotal.toFixed(2)}</span>
                 </div>
               </div>

               <Button 
                 className="w-full h-14 text-lg font-bold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all rounded-xl" 
                 size="lg" 
                 onClick={handlePlaceOrder} 
                 disabled={loading || !stripe}
               >
                 {loading ? (
                   <span className="flex items-center gap-2">
                     <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                     Processing...
                   </span>
                 ) : (
                   `Pay ₹${finalTotal.toFixed(2)}`
                 )}
               </Button>
               
               <p className="text-xs text-center text-slate-400">
                 By placing this order, you agree to our Terms of Service and Privacy Policy.
               </p>
             </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
};

const CheckoutPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-4">
      <Elements stripe={stripePromise}>
        <CheckoutForm />
      </Elements>
    </div>
  );
};

export default CheckoutPage;
