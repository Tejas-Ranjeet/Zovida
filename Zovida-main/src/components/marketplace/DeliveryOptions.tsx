import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Truck, Clock, Store } from 'lucide-react';
import { useCartStore, DeliveryOption } from '@/store/useCartStore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from 'sonner';

import { endpoints } from '@/lib/api';

export const DeliveryOptions = ({ userLocation }: { userLocation: { lat: number, lng: number } | null }) => {
  const { items, setDeliveryOption, setSelectedSlot, deliveryOption, selectedSlot } = useCartStore();
  const [options, setOptions] = useState<DeliveryOption[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const res = await fetch(endpoints.marketplace.deliveryQuote, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            cart_items: items.map(i => ({ product_id: i.product_id, quantity: i.quantity })),
            user_location: userLocation || undefined,
            pincode: "560037" // Fallback if location not granted
          })
        });
        const data = await res.json();
        setOptions(data.options);
        
        // Auto-select recommended if not already selected
        if (!deliveryOption && data.recommended_option) {
          const rec = data.options.find((o: any) => o.type === data.recommended_option);
          if (rec) setDeliveryOption(rec);
        }
      } catch (error) {
        toast.error("Failed to load delivery options");
      } finally {
        setLoading(false);
      }
    };
    
    if (items.length > 0) {
      fetchOptions();
    }
  }, [items, userLocation]); // Re-fetch if items or location change

  if (loading) return <div>Loading delivery options...</div>;

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-lg">Delivery Method</h3>
      <RadioGroup 
        value={deliveryOption?.type} 
        onValueChange={(val) => {
          const opt = options.find(o => o.type === val);
          if (opt) setDeliveryOption(opt);
        }}
        className="grid grid-cols-1 gap-4"
      >
        {options.map((option) => (
          <div key={option.type}>
            <Label
              htmlFor={option.type}
              className={`flex flex-col border rounded-lg p-4 cursor-pointer hover:bg-slate-50 transition-colors ${deliveryOption?.type === option.type ? 'border-blue-600 bg-blue-50/50' : 'border-slate-200'}`}
            >
              <div className="flex items-start gap-4">
                <RadioGroupItem value={option.type} id={option.type} className="mt-1" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-base flex items-center gap-2">
                      {option.type === 'pickup' && <Store className="h-4 w-4" />}
                      {option.type === 'express' && <Truck className="h-4 w-4" />}
                      {option.type === 'scheduled' && <Clock className="h-4 w-4" />}
                      {option.label}
                    </span>
                    <span className="font-bold">
                      {option.fee === 0 ? <span className="text-green-600">FREE</span> : `₹${option.fee}`}
                    </span>
                  </div>
                  
                  <div className="text-sm text-slate-500 mt-1 flex items-center gap-2">
                    {option.type === 'pickup' && "Ready for pickup in 10-15 mins"}
                    {option.type === 'express' && "Delivered directly to your door"}
                    {option.type === 'scheduled' && "Choose a convenient time slot"}
                  </div>

                  {option.type === 'scheduled' && deliveryOption?.type === 'scheduled' && (
                    <div className="mt-3">
                      <Select value={selectedSlot || ""} onValueChange={setSelectedSlot}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select Time Slot" />
                        </SelectTrigger>
                        <SelectContent>
                          {option.slots?.map(slot => (
                            <SelectItem key={slot} value={slot}>{slot}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </div>
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
};
