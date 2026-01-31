import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  MapPin, 
  Navigation, 
  Package, 
  Store, 
  User, 
  Activity,
  AlertTriangle,
  Zap
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Mock Data for Map Points
const REGIONS = [
  { id: 'north', name: 'North District', active: 124, issues: 2 },
  { id: 'south', name: 'South District', active: 89, issues: 0 },
  { id: 'east', name: 'East District', active: 45, issues: 5 },
  { id: 'west', name: 'West District', active: 210, issues: 1 },
];

const LIVE_EVENTS = [
  { id: 1, type: 'order', msg: 'Order #4829 placed in North District', time: 'Just now' },
  { id: 2, type: 'delivery', msg: 'Agent #22 reached Pharmacy GreenCross', time: '2m ago' },
  { id: 3, type: 'alert', msg: 'High demand surge in West District', time: '5m ago' },
  { id: 4, type: 'pharmacy', msg: 'Apollo Pharmacy went offline', time: '12m ago' },
];

export const LiveOperationsMap = () => {
  const [activeTab, setActiveTab] = useState('map');
  const [events, setEvents] = useState(LIVE_EVENTS);

  // Simulate live incoming events
  useEffect(() => {
    const interval = setInterval(() => {
      const newEvent = {
        id: Date.now(),
        type: Math.random() > 0.5 ? 'order' : 'delivery',
        msg: `Live Update: Action active in sector ${Math.floor(Math.random() * 4) + 1}`,
        time: 'Just now'
      };
      setEvents(prev => [newEvent, ...prev].slice(0, 10));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-140px)]">
      {/* Left Panel: Stats & Controls */}
      <div className="space-y-6">
        <Card className="bg-slate-900 text-white border-slate-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="text-green-400 animate-pulse" /> 
              System Health
            </CardTitle>
            <CardDescription className="text-slate-400">Real-time platform metrics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span>Active Users</span>
              <span className="font-mono text-xl text-green-400">1,248</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Pending Orders</span>
              <span className="font-mono text-xl text-yellow-400">42</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Active Agents</span>
              <span className="font-mono text-xl text-blue-400">18</span>
            </div>
            <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden mt-4">
              <div className="h-full bg-green-500 w-[85%] animate-pulse" />
            </div>
            <div className="text-xs text-right text-slate-500">Server Load: 85%</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Live Feed</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[300px]">
              <div className="divide-y">
                {events.map((event) => (
                  <div key={event.id} className="p-4 flex gap-3 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
                    <div className={`mt-1 p-1.5 rounded-full h-fit 
                      ${event.type === 'alert' ? 'bg-red-100 text-red-600' : 
                        event.type === 'order' ? 'bg-green-100 text-green-600' : 
                        'bg-blue-100 text-blue-600'}`}>
                      {event.type === 'alert' ? <AlertTriangle className="w-3 h-3" /> :
                       event.type === 'order' ? <Package className="w-3 h-3" /> :
                       <Navigation className="w-3 h-3" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{event.msg}</p>
                      <p className="text-xs text-muted-foreground">{event.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Main Map Visualization Area */}
      <div className="lg:col-span-2 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Tabs defaultValue="map" className="w-[400px]">
            <TabsList>
              <TabsTrigger value="map">Live Map</TabsTrigger>
              <TabsTrigger value="heat">Heatmap</TabsTrigger>
              <TabsTrigger value="agents">Agents</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="flex gap-2">
            <Badge variant="outline" className="gap-1 bg-green-50 text-green-700 border-green-200">
              <Zap className="w-3 h-3" /> Live Mode
            </Badge>
          </div>
        </div>

        <Card className="flex-1 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 relative overflow-hidden group">
          {/* Simulated Map Background */}
          <div className="absolute inset-0 opacity-10" 
               style={{ 
                 backgroundImage: 'radial-gradient(circle, #94a3b8 1px, transparent 1px)', 
                 backgroundSize: '20px 20px' 
               }} 
          />
          
          {/* Interactive Elements Layer */}
          <div className="relative h-full w-full p-8">
            {/* Region Markers */}
            <div className="absolute top-1/4 left-1/4 animate-bounce" style={{ animationDuration: '3s' }}>
              <MapMarker label="North Hub" count={45} type="hub" />
            </div>
            <div className="absolute top-1/3 right-1/4">
              <MapMarker label="East Pharma" count={12} type="pharmacy" />
            </div>
            <div className="absolute bottom-1/3 left-1/3">
              <MapMarker label="Central Dispatch" count={89} type="hub" active />
            </div>
            <div className="absolute bottom-1/4 right-1/3">
              <MapMarker label="West Zone" count={5} type="alert" />
            </div>

            {/* Moving Agents (Simulated with CSS) */}
            <div className="absolute top-1/2 left-1/2 w-3 h-3 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50 animate-ping" />
          </div>

          {/* Map Overlay Controls */}
          <div className="absolute bottom-4 right-4 flex flex-col gap-2">
            <Button size="icon" variant="secondary" className="shadow-md bg-white dark:bg-slate-800">
              <Navigation className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="secondary" className="shadow-md bg-white dark:bg-slate-800">
              <MapPin className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

const MapMarker = ({ label, count, type, active }: { label: string, count: number, type: string, active?: boolean }) => {
  const color = type === 'alert' ? 'bg-red-500' : type === 'hub' ? 'bg-blue-600' : 'bg-green-500';
  
  return (
    <div className="group relative flex flex-col items-center cursor-pointer hover:scale-110 transition-transform">
      <div className={`relative flex items-center justify-center w-8 h-8 rounded-full ${color} text-white shadow-lg ${active ? 'ring-4 ring-blue-500/30' : ''}`}>
        {type === 'alert' ? <AlertTriangle className="w-4 h-4" /> : 
         type === 'hub' ? <Store className="w-4 h-4" /> : 
         <Package className="w-4 h-4" />}
        {active && <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
        </span>}
      </div>
      <div className="mt-2 px-2 py-1 bg-white dark:bg-slate-800 rounded shadow text-xs font-bold whitespace-nowrap opacity-80 group-hover:opacity-100">
        {label} ({count})
      </div>
    </div>
  );
};
