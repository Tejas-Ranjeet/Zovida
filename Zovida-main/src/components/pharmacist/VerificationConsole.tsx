import React, { useState } from 'react';
import { 
  Check, 
  X, 
  AlertTriangle, 
  Maximize2, 
  ZoomIn, 
  ZoomOut, 
  RefreshCw, 
  FileText, 
  ChevronRight,
  Clock,
  User,
  Phone
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import { toast } from 'sonner';

interface OrderItem {
  name: string;
  quantity: number;
  dosage: string;
  available: boolean;
  substitute?: string;
}

interface OrderAlert {
  type: string;
  message: string;
}

interface Order {
  id: string;
  patient: string;
  age: number;
  phone: string;
  time: string;
  status: string;
  priority: string;
  rxImage: string;
  items: OrderItem[];
  alerts: OrderAlert[];
  doctorNote?: string;
}

// Mock Data
const PENDING_ORDERS: Order[] = [
  {
    id: 'ORD-7782',
    patient: 'Rahul Sharma',
    age: 45,
    phone: '+91 98765 43210',
    time: '10 mins ago',
    status: 'pending',
    priority: 'high',
    rxImage: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    items: [
      { name: 'Amoxyclav 625', quantity: 10, dosage: '1-0-1', available: true },
      { name: 'Dolo 650', quantity: 15, dosage: 'SOS', available: true },
      { name: 'Pan 40', quantity: 10, dosage: '1-0-0', available: false, substitute: 'Pantop 40' }
    ],
    alerts: [
      { type: 'allergy', message: 'Patient allergic to Penicillin (Check Amoxyclav)' }
    ]
  },
  {
    id: 'ORD-7783',
    patient: 'Sneha Gupta',
    age: 28,
    phone: '+91 98765 12345',
    time: '25 mins ago',
    status: 'verifying',
    priority: 'normal',
    rxImage: 'https://images.unsplash.com/photo-1631549916768-4119b2d5f926?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    items: [
      { name: 'Azithral 500', quantity: 3, dosage: '1-0-0', available: true },
      { name: 'Cetzine', quantity: 5, dosage: '0-0-1', available: true }
    ],
    alerts: []
  },
  {
    id: 'ORD-7784',
    patient: 'Vikram Singh',
    age: 62,
    phone: '+91 99887 77665',
    time: '1 hour ago',
    status: 'pending',
    priority: 'urgent',
    rxImage: 'https://images.unsplash.com/photo-1585435557343-3b092031a831?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    items: [
      { name: 'Telma 40', quantity: 30, dosage: '1-0-0', available: true },
      { name: 'EcoSprin 75', quantity: 30, dosage: '0-1-0', available: true }
    ],
    alerts: [
      { type: 'interaction', message: 'Moderate interaction detected with previous meds' }
    ]
  }
];

export const VerificationConsole = () => {
  const [selectedOrder, setSelectedOrder] = useState(PENDING_ORDERS[0]);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [activeTab, setActiveTab] = useState('queue');
  const [isSubstituteOpen, setIsSubstituteOpen] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.5, 3));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.5, 1));
  const handleResetZoom = () => setZoomLevel(1);

  const handleApprove = () => {
    setProcessingId(selectedOrder.id);
    setTimeout(() => {
      toast.success(`Order ${selectedOrder.id} approved and sent for packing.`);
      setProcessingId(null);
      // Logic to move to next order would go here
    }, 1500);
  };

  const handleReject = () => {
    toast.error(`Order ${selectedOrder.id} rejected. Notification sent to user.`);
  };

  const handleSubstitute = () => {
    setIsSubstituteOpen(false);
    toast.info("Substitution request sent to user for approval.");
  };

  return (
    <div className="flex h-[calc(100vh-140px)] bg-slate-50 dark:bg-slate-900 border rounded-xl overflow-hidden shadow-sm">
      {/* Sidebar - Queue */}
      <div className="w-80 border-r bg-white dark:bg-slate-950 flex flex-col">
        <div className="p-4 border-b">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            Live Queue
            <Badge variant="secondary" className="ml-auto bg-blue-100 text-blue-700">{PENDING_ORDERS.length}</Badge>
          </h2>
          <div className="flex gap-2 mt-4">
            <Badge variant="outline" className="cursor-pointer bg-slate-100">All</Badge>
            <Badge variant="outline" className="cursor-pointer">Urgent</Badge>
            <Badge variant="outline" className="cursor-pointer">Normal</Badge>
          </div>
        </div>
        
        <ScrollArea className="flex-1">
          <div className="divide-y">
            {PENDING_ORDERS.map((order) => (
              <div 
                key={order.id}
                onClick={() => setSelectedOrder(order)}
                className={`p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors ${selectedOrder.id === order.id ? 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-600' : ''}`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-bold text-sm">{order.id}</span>
                  <span className="text-xs text-muted-foreground">{order.time}</span>
                </div>
                <h3 className="font-medium text-slate-900 dark:text-slate-100">{order.patient}</h3>
                <div className="flex gap-2 mt-2">
                  {order.priority === 'urgent' && (
                    <Badge variant="destructive" className="text-[10px] h-5">Urgent</Badge>
                  )}
                  {order.alerts.length > 0 && (
                    <Badge variant="outline" className="text-[10px] h-5 border-amber-500 text-amber-600 flex gap-1">
                      <AlertTriangle size={8} /> Alert
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Main Console */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Left Panel - Rx Viewer */}
        <div className="flex-1 bg-slate-100 dark:bg-slate-900 flex flex-col border-r relative group">
          <div className="absolute top-4 right-4 z-10 flex flex-col gap-2 bg-white/90 dark:bg-slate-800/90 p-2 rounded-lg shadow-sm backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" onClick={handleZoomIn}><ZoomIn size={18} /></Button>
            <Button variant="ghost" size="icon" onClick={handleZoomOut}><ZoomOut size={18} /></Button>
            <Button variant="ghost" size="icon" onClick={handleResetZoom}><Maximize2 size={18} /></Button>
          </div>
          
          <div className="flex-1 overflow-auto flex items-center justify-center p-4">
            <div 
              className="relative transition-transform duration-200 ease-out origin-center shadow-2xl"
              style={{ transform: `scale(${zoomLevel})` }}
            >
              <img 
                src={selectedOrder.rxImage} 
                alt="Prescription" 
                className="max-w-full max-h-[80vh] object-contain rounded-md bg-white"
              />
            </div>
          </div>
          <div className="p-2 bg-white dark:bg-slate-950 border-t text-xs text-center text-muted-foreground">
            Rx View Mode • Scroll to Zoom • Drag to Pan
          </div>
        </div>

        {/* Right Panel - Verification Actions */}
        <div className="w-full md:w-[400px] bg-white dark:bg-slate-950 flex flex-col h-full overflow-hidden">
          <div className="p-6 border-b">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-700 dark:text-blue-300 font-bold">
                {selectedOrder.patient.charAt(0)}
              </div>
              <div>
                <h2 className="font-bold text-lg leading-tight">{selectedOrder.patient}</h2>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><User size={12} /> {selectedOrder.age}y/M</span>
                  <span>•</span>
                  <span className="flex items-center gap-1"><Phone size={12} /> {selectedOrder.phone}</span>
                </div>
              </div>
            </div>

            {/* Doctor's Note for Safety Overrides */}
            {/* @ts-ignore */}
            {selectedOrder.doctorNote && (
              <div className="mb-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                <h4 className="text-xs font-bold text-blue-700 dark:text-blue-300 flex items-center gap-2 mb-1">
                  <FileText className="w-3 h-3" />
                  CLINICAL OVERRIDE BY DR. GUPTA
                </h4>
                <p className="text-sm text-blue-800 dark:text-blue-200 italic">
                  "{/* @ts-ignore */}{selectedOrder.doctorNote}"
                </p>
              </div>
            )}

            {selectedOrder.alerts.length > 0 && (
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3 mb-2">
                <div className="flex gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
                  <div>
                    <h4 className="font-bold text-amber-800 dark:text-amber-200 text-sm">Safety Alert</h4>
                    <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                      {selectedOrder.alerts[0].message}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <ScrollArea className="flex-1 p-6">
            <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider mb-4">Ordered Items</h3>
            <div className="space-y-4">
              {selectedOrder.items.map((item, idx) => (
                <div key={idx} className="flex gap-3 items-start group">
                  <div className={`mt-1 h-5 w-5 rounded-full border flex items-center justify-center shrink-0 ${item.available ? 'border-slate-300' : 'border-red-300 bg-red-50'}`}>
                    <div className={`h-2.5 w-2.5 rounded-full ${item.available ? 'bg-slate-300' : 'bg-red-500'}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <h4 className="font-bold text-sm">{item.name}</h4>
                      <span className="font-mono text-xs font-bold text-slate-500">x{item.quantity}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                      <Badge variant="secondary" className="text-[10px] h-5 px-1.5">{item.dosage}</Badge>
                      {item.available ? (
                        <span className="text-green-600 flex items-center gap-0.5"><Check size={10} /> In Stock</span>
                      ) : (
                        <span className="text-red-500 font-medium">Out of Stock</span>
                      )}
                    </div>
                    
                    {!item.available && (
                      <div className="mt-2">
                        <Dialog open={isSubstituteOpen} onOpenChange={setIsSubstituteOpen}>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="h-7 text-xs w-full border-dashed border-blue-300 text-blue-600 hover:bg-blue-50">
                              <RefreshCw size={10} className="mr-1.5" /> 
                              Suggest Substitute
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Suggest Substitute</DialogTitle>
                              <DialogDescription>
                                {item.name} is out of stock. Select a generic alternative.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="py-4 space-y-3">
                              <div className="p-3 border rounded-lg hover:bg-slate-50 cursor-pointer flex justify-between items-center bg-blue-50 border-blue-200">
                                <div>
                                  <div className="font-bold text-sm">{item.substitute} (Generic)</div>
                                  <div className="text-xs text-muted-foreground">Same salt composition • ₹45 cheaper</div>
                                </div>
                                <Badge className="bg-green-600">Best Match</Badge>
                              </div>
                              <div className="p-3 border rounded-lg hover:bg-slate-50 cursor-pointer flex justify-between items-center">
                                <div>
                                  <div className="font-bold text-sm">Pansec 40</div>
                                  <div className="text-xs text-muted-foreground">Brand Alternative</div>
                                </div>
                              </div>
                            </div>
                            <DialogFooter>
                              <Button variant="outline" onClick={() => setIsSubstituteOpen(false)}>Cancel</Button>
                              <Button onClick={handleSubstitute}>Send Suggestion</Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          <div className="p-6 border-t bg-slate-50 dark:bg-slate-900">
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={handleReject}>
                <X className="mr-2 h-4 w-4" /> Reject
              </Button>
              <Button className="w-full bg-green-600 hover:bg-green-700" onClick={handleApprove} disabled={!!processingId}>
                {processingId ? (
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Check className="mr-2 h-4 w-4" />
                )}
                {processingId ? 'Processing...' : 'Approve Order'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
