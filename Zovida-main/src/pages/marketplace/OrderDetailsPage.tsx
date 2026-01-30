import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { marketplaceService } from '@/services/marketplaceService';
import { Order } from '@/types/marketplace';
import { ArrowLeft, Package, Truck, CheckCircle, Clock, MapPin, Store } from 'lucide-react';
import MedicineImage from '@/components/marketplace/MedicineImage';

import { Skeleton } from '@/components/ui/skeleton';

const OrderDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchOrder = async () => {
      try {
        const data = await marketplaceService.getOrderById(id);
        setOrder(data);
      } catch (error) {
        toast.error("Failed to load order details");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-4 pb-20">
        <div className="container mx-auto max-w-3xl space-y-6">
          <div className="space-y-2">
             <Skeleton className="h-6 w-24" />
             <div className="flex justify-between items-center">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-6 w-24 rounded-full" />
             </div>
             <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center bg-slate-50">
        <div className="bg-white p-8 rounded-2xl shadow-sm border max-w-md w-full">
            <Package className="h-16 w-16 mx-auto text-slate-300 mb-4" />
            <h2 className="text-xl font-bold mb-2">Order Not Found</h2>
            <p className="text-slate-500 mb-6">The order you are looking for doesn't exist or you don't have permission to view it.</p>
            <Button onClick={() => navigate('/orders')} className="w-full">Back to My Orders</Button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'delivered': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-4 pb-20">
      <div className="container mx-auto max-w-3xl">
        <div className="mb-6">
          <Button variant="ghost" size="sm" onClick={() => navigate('/orders')} className="gap-2 pl-0 hover:bg-transparent hover:text-blue-600">
            <ArrowLeft size={16} /> Back to Orders
          </Button>
          <div className="flex items-center justify-between mt-2">
            <h1 className="text-2xl font-bold">Order #{order.id}</h1>
            <Badge className={getStatusColor(order.status)}>
              {order.status.replace(/_/g, ' ').toUpperCase()}
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Placed on {new Date(order.created_at).toLocaleDateString()} at {new Date(order.created_at).toLocaleTimeString()}
          </p>
        </div>

        <div className="grid gap-6">
          {/* Status Tracker */}
          <Card>
            <CardHeader><CardTitle className="text-lg">Order Status</CardTitle></CardHeader>
            <CardContent>
               <div className="flex items-center justify-between relative">
                  {/* Simple tracker for now */}
                  <div className="absolute left-0 top-1/2 w-full h-1 bg-slate-100 dark:bg-slate-800 -z-10"></div>
                  {['pending', 'accepted', 'packed', 'out_for_delivery', 'delivered'].map((step, index) => {
                     const isCompleted = ['pending', 'accepted', 'packed', 'out_for_delivery', 'delivered'].indexOf(order.status) >= index;
                     const isCurrent = order.status === step;
                     return (
                        <div key={step} className="flex flex-col items-center gap-2 bg-white dark:bg-slate-950 px-2">
                           <div className={`h-8 w-8 rounded-full flex items-center justify-center border-2 ${isCompleted ? 'bg-green-600 border-green-600 text-white' : 'border-slate-200 text-slate-300'}`}>
                              {isCompleted ? <CheckCircle size={14} /> : <div className="h-2 w-2 rounded-full bg-current" />}
                           </div>
                           <span className={`text-xs font-medium ${isCurrent ? 'text-green-600' : 'text-slate-500'} capitalize`}>{step.replace(/_/g, ' ')}</span>
                        </div>
                     )
                  })}
               </div>
            </CardContent>
          </Card>

          {/* Items */}
          <Card>
            <CardHeader><CardTitle className="text-lg">Items</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {order.items?.map((item: any) => (
                <div key={item.id} className="flex gap-4">
                  <div className="h-16 w-16 bg-slate-50 rounded-lg border overflow-hidden shrink-0">
                    <MedicineImage product={{...item, dosage_form: 'Tablet'}} className="h-full w-full p-2 object-contain" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900 dark:text-slate-100">{item.name}</h4>
                    <p className="text-sm text-slate-500">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">₹{item.price_at_time * item.quantity}</p>
                  </div>
                </div>
              ))}
              <Separator />
              <div className="space-y-2 text-sm">
                 <div className="flex justify-between">
                    <span className="text-slate-500">Subtotal</span>
                    <span>₹{order.items?.reduce((acc: number, item: any) => acc + (item.price_at_time * item.quantity), 0) || 0}</span>
                 </div>
                 <div className="flex justify-between">
                    <span className="text-slate-500">Delivery Fee</span>
                    <span>₹{(order as any).delivery_fee || 0}</span>
                 </div>
                 <div className="flex justify-between font-bold text-base pt-2">
                    <span>Total</span>
                    <span>₹{order.total_amount}</span>
                 </div>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Info */}
          <Card>
             <CardHeader><CardTitle className="text-lg">Delivery Details</CardTitle></CardHeader>
             <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                   <Store className="h-5 w-5 text-slate-400 mt-0.5" />
                   <div>
                      <p className="font-medium text-sm">Pharmacy</p>
                      <p className="text-slate-500 text-sm">{order.pharmacy_name || "Assigned Pharmacy"}</p>
                   </div>
                </div>
                <div className="flex items-start gap-3">
                   <MapPin className="h-5 w-5 text-slate-400 mt-0.5" />
                   <div>
                      <p className="font-medium text-sm">Delivery Address</p>
                      <p className="text-slate-500 text-sm">{(order as any).shipping_address || "Address not available"}</p>
                   </div>
                </div>
                <div className="flex items-start gap-3">
                   {order.delivery_type === 'express' ? <Truck className="h-5 w-5 text-slate-400 mt-0.5" /> : <Clock className="h-5 w-5 text-slate-400 mt-0.5" />}
                   <div>
                      <p className="font-medium text-sm">Method</p>
                      <p className="text-slate-500 text-sm capitalize">{order.delivery_type} Delivery</p>
                   </div>
                </div>
             </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsPage;
