import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Truck, MapPin, Package, Clock, User, CheckCircle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';

// Mock Data
const READY_ORDERS = [
  { id: 'ORD-7782', customer: 'Rahul Sharma', address: '123 Main St, Mumbai', items: 3, status: 'Ready for Pickup', time: '10 mins ago' },
  { id: 'ORD-7783', customer: 'Priya Singh', address: '45 Park Ave, Delhi', items: 1, status: 'Ready for Pickup', time: '25 mins ago' },
  { id: 'ORD-7784', customer: 'Amit Patel', address: '88 Lake View, Bangalore', items: 5, status: 'Ready for Pickup', time: '40 mins ago' },
];

const AVAILABLE_AGENTS = [
  { id: 'AGT-01', name: 'Vikram Rider', status: 'Available', distance: '0.5 km', vehicle: 'Bike' },
  { id: 'AGT-02', name: 'Suresh Express', status: 'Busy', distance: '2.1 km', vehicle: 'Scooter' },
  { id: 'AGT-03', name: 'Fast Track', status: 'Available', distance: '1.2 km', vehicle: 'Bike' },
];

export const DeliveryDispatcher = () => {
  const [orders, setOrders] = useState(READY_ORDERS);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);

  const handleAssign = (agentId: string) => {
    if (!selectedOrder) {
      toast.error("Please select an order first");
      return;
    }
    
    toast.success(`Order ${selectedOrder} assigned to Agent ${agentId}`);
    setOrders(prev => prev.filter(o => o.id !== selectedOrder));
    setSelectedOrder(null);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
      {/* Orders List */}
      <Card className="md:col-span-2 flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-blue-600" />
            Ready for Dispatch
          </CardTitle>
          <CardDescription>Select an order to assign a delivery agent.</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-0">
          <ScrollArea className="h-full p-4">
            <div className="space-y-3">
              {orders.map((order) => (
                <div 
                  key={order.id} 
                  className={`p-4 border rounded-lg cursor-pointer transition-all ${selectedOrder === order.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 ring-1 ring-blue-500' : 'hover:border-slate-300 dark:hover:border-slate-700'}`}
                  onClick={() => setSelectedOrder(order.id)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="font-semibold text-lg">{order.id}</div>
                    <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-100">{order.status}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <User className="h-3 w-3" /> {order.customer}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3 w-3" /> {order.time}
                    </div>
                    <div className="flex items-center gap-2 col-span-2">
                      <MapPin className="h-3 w-3" /> {order.address}
                    </div>
                  </div>
                </div>
              ))}
              {orders.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <CheckCircle className="h-12 w-12 mb-4 text-green-500" />
                  <p>All orders dispatched!</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Available Agents */}
      <Card className="flex flex-col bg-slate-50 dark:bg-slate-900">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5 text-orange-600" />
            Nearby Agents
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-0">
          <ScrollArea className="h-full p-4">
            <div className="space-y-3">
              {AVAILABLE_AGENTS.map((agent) => (
                <div key={agent.id} className="bg-white dark:bg-slate-950 p-3 rounded-lg border shadow-sm">
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>{agent.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="font-medium text-sm">{agent.name}</div>
                      <div className="text-xs text-muted-foreground">{agent.vehicle} • {agent.distance} away</div>
                    </div>
                    <div className={`h-2 w-2 rounded-full ${agent.status === 'Available' ? 'bg-green-500' : 'bg-yellow-500'}`} />
                  </div>
                  <Button 
                    className="w-full" 
                    size="sm" 
                    disabled={agent.status !== 'Available' || !selectedOrder}
                    onClick={() => handleAssign(agent.id)}
                  >
                    {agent.status === 'Available' ? 'Assign Order' : 'Busy'}
                  </Button>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};
