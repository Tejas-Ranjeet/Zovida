import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Truck, MapPin, Clock, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const DELIVERIES = [
  { id: 'DEL-1001', orderId: '#ORD-8852', driver: 'Vikram Singh', destination: 'Sector 45, Gurgaon', status: 'Out for Delivery', eta: '15 mins' },
  { id: 'DEL-1002', orderId: '#ORD-8855', driver: 'Rajesh Kumar', destination: 'DLF Phase 3', status: 'Assigned', eta: '45 mins' },
  { id: 'DEL-1003', orderId: '#ORD-8840', driver: 'Amit Verma', destination: 'Cyber City', status: 'Delivered', eta: '-' },
  { id: 'DEL-1004', orderId: '#ORD-8860', driver: 'Suresh Yadav', destination: 'Sohna Road', status: 'Pending Pickup', eta: '1 hr' },
];

export const DeliveryTracker = () => {
  const [deliveries, setDeliveries] = useState(DELIVERIES);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">Active Fleet</CardTitle>
            <Truck className="h-4 w-4 text-blue-700 dark:text-blue-300" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">8</div>
            <p className="text-xs text-blue-600/80">Drivers currently online</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Live Delivery Tracking</CardTitle>
          <CardDescription>Monitor outgoing orders and driver status.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Delivery ID</TableHead>
                <TableHead>Order ID</TableHead>
                <TableHead>Driver</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead>ETA</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deliveries.map((delivery) => (
                <TableRow key={delivery.id}>
                  <TableCell className="font-mono text-xs">{delivery.id}</TableCell>
                  <TableCell>{delivery.orderId}</TableCell>
                  <TableCell className="font-medium">{delivery.driver}</TableCell>
                  <TableCell className="flex items-center gap-1 text-muted-foreground">
                    <MapPin className="h-3 w-3" /> {delivery.destination}
                  </TableCell>
                  <TableCell>{delivery.eta}</TableCell>
                  <TableCell>
                    <Badge variant={
                      delivery.status === 'Delivered' ? 'default' : 
                      delivery.status === 'Out for Delivery' ? 'secondary' : 
                      delivery.status === 'Pending Pickup' ? 'outline' : 'secondary'
                    } className={
                        delivery.status === 'Out for Delivery' ? 'bg-blue-100 text-blue-800 hover:bg-blue-100' : ''
                    }>
                      {delivery.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm">Track</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
