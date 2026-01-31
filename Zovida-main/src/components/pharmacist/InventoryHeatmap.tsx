import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, Package } from 'lucide-react';
import { toast } from 'sonner';

import { API_BASE_URL } from '@/lib/api';

// Mock inventory data
const INITIAL_INVENTORY = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    name: `Drug-${i}`,
    daysUntilExpiry: Math.floor(Math.random() * 365),
    stock: Math.floor(Math.random() * 100),
}));

export const InventoryHeatmap = () => {
    const [inventory, setInventory] = useState(INITIAL_INVENTORY);
    const [alerts, setAlerts] = useState<any[]>([]);

    useEffect(() => {
        // Connect to Inventory WebSocket
        const wsProtocol = API_BASE_URL.startsWith('https') ? 'wss' : 'ws';
        const wsUrl = API_BASE_URL.replace(/^http(s)?:\/\//, '') + '/pharmacist/ws/inventory';
        const ws = new WebSocket(`${wsProtocol}://${wsUrl}`);

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'low_stock') {
                toast.warning(`Low Stock Alert: ${data.drug} (${data.remaining} remaining)`);
                setAlerts(prev => [data, ...prev].slice(0, 5));
            }
        };

        return () => ws.close();
    }, []);

    const getColor = (days: number) => {
        if (days < 30) return 'bg-red-500';
        if (days < 90) return 'bg-orange-400';
        if (days < 180) return 'bg-yellow-300';
        return 'bg-green-400';
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex justify-between items-center">
                    <span>Expiry Risk Heatmap</span>
                    <div className="flex gap-2 text-xs">
                        <span className="flex items-center gap-1"><div className="w-3 h-3 bg-red-500 rounded" /> &lt; 30 days</span>
                        <span className="flex items-center gap-1"><div className="w-3 h-3 bg-orange-400 rounded" /> &lt; 90 days</span>
                        <span className="flex items-center gap-1"><div className="w-3 h-3 bg-green-400 rounded" /> Safe</span>
                    </div>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    {/* Alerts Section */}
                    {alerts.length > 0 && (
                        <div className="space-y-2">
                            {alerts.map((alert, idx) => (
                                <Alert key={idx} variant="destructive">
                                    <AlertTriangle className="h-4 w-4" />
                                    <AlertTitle>Low Stock: {alert.drug}</AlertTitle>
                                    <AlertDescription>
                                        Only {alert.remaining} units remaining. Please reorder immediately.
                                    </AlertDescription>
                                </Alert>
                            ))}
                        </div>
                    )}

                    {/* Heatmap Grid */}
                    <div className="grid grid-cols-10 gap-1">
                        {inventory.map((item) => (
                            <TooltipProvider key={item.id}>
                                <Tooltip>
                                    <TooltipTrigger>
                                        <div 
                                            className={`h-8 w-full rounded-sm cursor-pointer transition-all hover:scale-110 ${getColor(item.daysUntilExpiry)}`}
                                        />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p className="font-bold">{item.name}</p>
                                        <p>Expires in: {item.daysUntilExpiry} days</p>
                                        <p>Stock: {item.stock}</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};
