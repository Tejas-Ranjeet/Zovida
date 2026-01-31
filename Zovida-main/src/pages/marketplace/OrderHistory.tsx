import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Truck, Package, CheckCircle, Clock, MapPin, ChevronRight, Store, PlayCircle, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { Link, useNavigate } from 'react-router-dom';
import { marketplaceService } from '@/services/marketplaceService';
import { Order } from '@/types/marketplace';

import { Skeleton } from '@/components/ui/skeleton';

interface OrderHistoryProps {
  embedded?: boolean;
}

const OrderHistory = ({ embedded = false }: OrderHistoryProps) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  // Use logged in user ID
  const userId = localStorage.getItem('zovida_user_id') || '1';

  const fetchOrders = async () => {
    // Only set loading on initial fetch
    if (orders.length === 0) setLoading(true);
    try {
      const data = await marketplaceService.getUserOrders(parseInt(userId));
      setOrders(data);
    } catch (error) {
      toast.error("Failed to load orders");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000); // Poll for updates
    return () => clearInterval(interval);
  }, []);

  const simulateProgress = async (orderId: number, currentStatus: string) => {
    let nextStatus = '';
    if (currentStatus === 'pending') nextStatus = 'accepted';
    else if (currentStatus === 'accepted') nextStatus = 'packed';
    else if (currentStatus === 'packed') nextStatus = 'out_for_delivery';
    else if (currentStatus === 'out_for_delivery') nextStatus = 'delivered';
    else return;

import { endpoints } from '@/lib/api';

    try {
      const res = await fetch(`${endpoints.auth.login.replace('/auth/login', '')}/pharmacist/orders/${orderId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        toast.success(`Demo: Order moved to ${nextStatus}`);
        fetchOrders();
      }
    } catch (e) {
      toast.error("Failed to simulate progress");
    }
  };

  const getStatusStep = (status: string) => {
    switch(status) {
      case 'pending': return 1;
      case 'accepted': return 2;
      case 'packed': return 3;
      case 'out_for_delivery': return 4;
      case 'delivered': return 5;
      case 'cancelled': return 0;
      default: return 1;
    }
  };

  const steps = [
    { label: 'Order Placed', icon: FileText, status: 'pending' },
    { label: 'Accepted', icon: Store, status: 'accepted' },
    { label: 'Packed', icon: Package, status: 'packed' },
    { label: 'On the Way', icon: Truck, status: 'out_for_delivery' },
    { label: 'Delivered', icon: CheckCircle, status: 'delivered' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-4 pb-20">
      <div className="container mx-auto max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold tracking-tight">My Orders</h1>
          <Button variant="outline" size="sm" onClick={fetchOrders}>Refresh</Button>
        </div>
        
        {loading ? (
          <div className="space-y-6">
             {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white p-6 rounded-lg border shadow-sm space-y-4">
                   <div className="flex justify-between">
                      <div className="space-y-2">
                         <Skeleton className="h-5 w-48" />
                         <Skeleton className="h-4 w-32" />
                      </div>
                      <Skeleton className="h-8 w-24" />
                   </div>
                   <Skeleton className="h-16 w-full rounded-md" />
                   <div className="grid grid-cols-2 gap-4">
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                   </div>
                </div>
             ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-lg border shadow-sm">
            <h3 className="text-lg font-medium text-slate-900">No orders yet</h3>
            <p className="text-slate-500 mb-4">Looks like you haven't placed any orders yet.</p>
            {!embedded && (
              <Button asChild>
                <Link to="/marketplace-loading">Start Shopping</Link>
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const currentStep = getStatusStep(order.status);
              
              return (
                <Card key={order.id} className="overflow-hidden">
                  <CardHeader className="bg-slate-50/50 pb-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                          <span>Order #{order.id}</span>
                          <span>•</span>
                          <span>{new Date(order.created_at).toLocaleDateString()}</span>
                        </div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          {order.pharmacy_name}
                          <Badge variant="outline" className="font-normal text-xs ml-2">
                            {order.delivery_type === 'pickup' ? 'Store Pickup' : 
                             order.delivery_type === 'express' ? 'Express Delivery' : 'Scheduled Delivery'}
                          </Badge>
                        </CardTitle>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="font-bold text-lg">₹{order.total_amount.toFixed(2)}</div>
                        
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-7 text-xs"
                          onClick={() => navigate(`/order/${order.id}`)}
                        >
                          View Details <ChevronRight className="w-3 h-3 ml-1" />
                        </Button>

                        {/* Demo Simulation Button */}
                        {order.status !== 'delivered' && order.status !== 'cancelled' && (
                          <Button 
                            variant="secondary" 
                            size="sm" 
                            className="h-7 text-xs bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border-indigo-200 border"
                            onClick={() => simulateProgress(order.id, order.status)}
                          >
                            <PlayCircle className="w-3 h-3 mr-1" /> Demo: Advance
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-6">
                    {/* Status Tracker */}
                    <div className="mb-8 relative">
                      <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-100 -translate-y-1/2 rounded-full z-0"></div>
                      <div 
                        className="absolute top-1/2 left-0 h-1 bg-green-500 -translate-y-1/2 rounded-full z-0 transition-all duration-500"
                        style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
                      ></div>
                      
                      <div className="relative z-10 flex justify-between w-full">
                        {steps.map((step, index) => {
                          const isCompleted = index + 1 <= currentStep;
                          const isCurrent = index + 1 === currentStep;
                          
                          return (
                            <div key={step.label} className="flex flex-col items-center">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors duration-300 bg-white
                                ${isCompleted ? 'border-green-500 text-green-500' : 'border-slate-200 text-slate-300'}
                                ${isCurrent ? 'ring-4 ring-green-100' : ''}
                              `}>
                                <step.icon className="w-4 h-4" />
                              </div>
                              <span className={`text-[10px] mt-1 font-medium ${isCompleted ? 'text-slate-900' : 'text-slate-400'}`}>
                                {step.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Delivery Info */}
                    <div className="grid md:grid-cols-2 gap-4 mb-4 bg-slate-50 p-4 rounded-lg">
                      <div>
                        <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1">Delivery Estimate</h4>
                        <div className="flex items-center gap-2 text-sm font-medium">
                          <Clock className="h-4 w-4 text-slate-500"/>
                          {order.status === 'delivered' ? (
                            <span className="text-green-600">Delivered on {new Date(order.updated_at).toLocaleDateString()}</span>
                          ) : order.delivery_type === 'scheduled' ? (
                            <span>{order.delivery_slot_start} - {order.delivery_slot_end}</span>
                          ) : (
                            <span>
                              {order.delivery_type === 'pickup' ? 'Ready in' : 'Arriving in'} {order.eta_min_minutes}-{order.eta_max_minutes} mins
                            </span>
                          )}
                        </div>
                      </div>
                      <div>
                         <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1">Delivery Address</h4>
                         <div className="flex items-center gap-2 text-sm">
                           <MapPin className="h-4 w-4 text-slate-500"/>
                           <span className="truncate">{order.shipping_address}</span>
                         </div>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="space-y-3">
                      {order.items.map((item: any) => (
                        <div key={item.id} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-slate-100 rounded flex items-center justify-center text-xs font-bold text-slate-600">
                              {item.quantity}x
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">{item.name}</p>
                              <p className="text-slate-500 text-xs">Unit Price: ₹{item.price_at_time}</p>
                            </div>
                          </div>
                          <div className="font-medium">₹{(item.price_at_time * item.quantity).toFixed(2)}</div>
                        </div>
                      ))}
                    </div>

                    <Separator className="my-4"/>
                    
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between text-slate-500">
                        <span>Subtotal</span>
                        <span>₹{(order.total_amount - (order.delivery_fee || 0)).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>Delivery Fee</span>
                        <span>₹{(order.delivery_fee || 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-base text-slate-900 pt-2">
                        <span>Total Paid</span>
                        <span>₹{order.total_amount.toFixed(2)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistory;
