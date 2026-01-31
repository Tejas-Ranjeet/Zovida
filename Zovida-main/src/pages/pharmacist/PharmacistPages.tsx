import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Calendar, CheckCircle, Package, Truck, Clock, MapPin, FileText, Timer } from 'lucide-react';
import { toast } from 'sonner';

import { endpoints } from '@/lib/api';

export const PharmacistOrders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  // Assuming logged in pharmacist ID is 6 (from seed) or need to get from context
  const pharmacistId = 6; 

  const fetchOrders = async () => {
    try {
      const res = await fetch(endpoints.pharmacist.orders(pharmacistId));
      const data = await res.json();
      setOrders(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // Poll for new orders every 30 seconds
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (orderId: number, status: string) => {
    try {
      const res = await fetch(endpoints.pharmacist.updateOrderStatus(orderId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        toast.success(`Order marked as ${status}`);
        fetchOrders();
      } else {
        toast.error("Failed to update status");
      }
    } catch (error) {
      toast.error("Network error");
    }
  };

  const getDeliveryIcon = (type: string) => {
    switch(type) {
      case 'express': return <Truck className="h-4 w-4" />;
      case 'scheduled': return <Calendar className="h-4 w-4" />;
      default: return <MapPin className="h-4 w-4" />;
    }
  };

  const getDeliveryLabel = (order: any) => {
    if (order.delivery_type === 'scheduled') {
      return `Scheduled: ${order.delivery_slot_start} - ${order.delivery_slot_end}`;
    }
    if (order.delivery_type === 'express') {
      return `Express ETA: ${order.eta_min_minutes}-${order.eta_max_minutes} mins`;
    }
    return `Pickup (Ready in ~${order.pharmacy_prep_minutes} mins)`;
  };

  return (
    <div className="space-y-6">
       <div className="flex items-center justify-between">
         <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Incoming Orders</h1>
         <Button onClick={fetchOrders} variant="outline" size="sm"><Timer className="mr-2 h-4 w-4"/> Refresh</Button>
       </div>
       
       {loading ? <div>Loading...</div> : orders.length === 0 ? 
        <div className="text-center py-10 text-muted-foreground">No active orders found.</div> : (
         <div className="grid gap-6">
           {orders.map(order => (
             <Card key={order.id} className="overflow-hidden border-l-4 border-l-blue-600">
               <CardHeader className="bg-slate-50/50 pb-4">
                 <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                   <div>
                     <div className="flex items-center gap-2 mb-1">
                       <Badge variant={order.delivery_type === 'express' ? 'destructive' : 'secondary'} className="uppercase">
                         {order.delivery_type}
                       </Badge>
                       <span className="text-xs text-muted-foreground">#{order.id}</span>
                       <span className="text-xs text-muted-foreground">• {new Date(order.created_at).toLocaleString()}</span>
                     </div>
                     <CardTitle className="text-lg flex items-center gap-2">
                       {order.patient_name}
                       {order.prescription_url && (
                         <a href={order.prescription_url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-sm font-normal flex items-center">
                           <FileText className="h-3 w-3 mr-1"/> View Rx
                         </a>
                       )}
                     </CardTitle>
                     <CardDescription className="flex items-center gap-1 mt-1">
                       <MapPin className="h-3 w-3"/> {order.shipping_address}
                     </CardDescription>
                   </div>
                   
                   <div className="flex flex-col items-end gap-2">
                      <div className="flex items-center gap-2 font-medium text-sm bg-white px-3 py-1 rounded-full border shadow-sm">
                        {getDeliveryIcon(order.delivery_type)}
                        {getDeliveryLabel(order)}
                      </div>
                      <Badge variant={
                        order.status === 'pending' ? 'default' : 
                        order.status === 'delivered' ? 'outline' : 'secondary'
                      } className="capitalize">
                        {order.status.replace('_', ' ')}
                      </Badge>
                   </div>
                 </div>
               </CardHeader>
               
               <CardContent className="pt-4">
                 <div className="space-y-4">
                   <div className="bg-slate-50 p-4 rounded-lg text-sm border">
                     {order.items.map((item: any) => (
                       <div key={item.id} className="flex justify-between py-2 border-b last:border-0 border-slate-100">
                         <div className="flex items-center gap-2">
                            <span className="bg-slate-200 text-slate-700 w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold">
                              {item.quantity}x
                            </span>
                            <span className="font-medium">{item.name}</span>
                         </div>
                         <span className="font-bold text-slate-700">₹{(item.price_at_time * item.quantity).toFixed(2)}</span>
                       </div>
                     ))}
                     
                     <div className="border-t border-slate-200 mt-2 pt-2 space-y-1">
                        <div className="flex justify-between text-slate-500">
                          <span>Subtotal</span>
                          <span>₹{(order.total_amount - (order.delivery_fee || 0)).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-slate-500">
                          <span>Delivery Fee</span>
                          <span>₹{(order.delivery_fee || 0).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-lg text-slate-900 pt-1">
                           <span>Total</span>
                           <span>₹{order.total_amount.toFixed(2)}</span>
                        </div>
                     </div>
                   </div>

                   {order.delivery_notes && (
                     <div className="text-sm bg-yellow-50 text-yellow-800 p-3 rounded border border-yellow-100">
                       <strong>Note:</strong> {order.delivery_notes}
                     </div>
                   )}
                 </div>
               </CardContent>
               
               <CardFooter className="bg-slate-50/50 flex justify-end gap-2 py-3">
                 {order.status === 'pending' && (
                   <>
                     <Button variant="outline" onClick={() => updateStatus(order.id, 'rejected')} className="text-red-600 hover:text-red-700 hover:bg-red-50">Reject</Button>
                     <Button onClick={() => updateStatus(order.id, 'accepted')} className="bg-blue-600 hover:bg-blue-700">
                       Accept Order
                       {/* Demo: Countdown could go here */}
                     </Button>
                   </>
                 )}
                 {order.status === 'accepted' && (
                   <Button onClick={() => updateStatus(order.id, 'packed')} className="bg-purple-600 hover:bg-purple-700">
                     <Package className="mr-2 h-4 w-4"/> Mark Packed
                   </Button>
                 )}
                 {order.status === 'packed' && order.delivery_type !== 'pickup' && (
                   <Button onClick={() => updateStatus(order.id, 'out_for_delivery')} className="bg-orange-600 hover:bg-orange-700">
                     <Truck className="mr-2 h-4 w-4"/> Out for Delivery
                   </Button>
                 )}
                 {order.status === 'packed' && order.delivery_type === 'pickup' && (
                   <Button onClick={() => updateStatus(order.id, 'delivered')} className="bg-green-600 hover:bg-green-700">
                     <CheckCircle className="mr-2 h-4 w-4"/> Mark Picked Up
                   </Button>
                 )}
                 {order.status === 'out_for_delivery' && (
                   <Button onClick={() => updateStatus(order.id, 'delivered')} className="bg-green-600 hover:bg-green-700">
                     <CheckCircle className="mr-2 h-4 w-4"/> Mark Delivered
                   </Button>
                 )}
                 {order.status === 'delivered' && (
                   <span className="text-green-600 font-medium flex items-center">
                     <CheckCircle className="mr-1 h-4 w-4"/> Completed
                   </span>
                 )}
               </CardFooter>
             </Card>
           ))}
         </div>
       )}
    </div>
  );
};

export const PharmacistPayments = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Subscription & Billing</h1>
      
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-green-100 bg-green-50/50 dark:bg-green-900/10 dark:border-green-900">
          <CardHeader>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-6 w-6 text-green-600" />
              <CardTitle className="text-green-700 dark:text-green-400">Pharmacy Plan Active</CardTitle>
            </div>
            <CardDescription>
              Your pharmacy is listed on the Zovida Network.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Current Plan</span>
                <span className="font-bold">Premium Pharmacy</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Monthly Fee</span>
                <span className="font-bold">₹2,500</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Next Billing Date</span>
                <span className="font-bold">Feb 24, 2026</span>
              </div>
              <Button className="w-full bg-green-600 hover:bg-green-700">Manage Subscription</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CreditCard className="h-6 w-6 text-slate-600" />
              <CardTitle>Payment Method</CardTitle>
            </div>
            <CardDescription>
              Manage your billing details.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4 mb-4">
              <div className="h-10 w-16 bg-slate-100 rounded flex items-center justify-center">
                <span className="font-bold text-slate-500">VISA</span>
              </div>
              <div>
                <p className="font-medium">•••• •••• •••• 4242</p>
                <p className="text-xs text-muted-foreground">Expires 12/28</p>
              </div>
            </div>
            <Button variant="outline" className="w-full">Update Card</Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Invoice History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center">
                    <Calendar className="h-5 w-5 text-slate-600" />
                  </div>
                  <div>
                    <p className="font-medium">Monthly Subscription</p>
                    <p className="text-sm text-muted-foreground">Jan {24 - i}, 2026</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900">₹2,500.00</p>
                  <p className="text-xs text-green-600">Paid</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export const PharmacistRequests = () => (
  <Card>
    <CardHeader><CardTitle>Refill Requests</CardTitle></CardHeader>
    <CardContent>Pending prescription refill requests.</CardContent>
  </Card>
);

export const PharmacistSettings = () => (
  <Card>
    <CardHeader><CardTitle>Store Settings</CardTitle></CardHeader>
    <CardContent>Pharmacy details and operating hours.</CardContent>
  </Card>
);
