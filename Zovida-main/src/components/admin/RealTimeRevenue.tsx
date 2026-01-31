import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { API_BASE_URL } from '@/lib/api';

export const RealTimeRevenue = () => {
    const [revenue, setRevenue] = useState(1245000);
    const [lastUpdate, setLastUpdate] = useState<{amount: number, timestamp: string} | null>(null);

    useEffect(() => {
        // Construct WebSocket URL from API_BASE_URL
        const wsProtocol = API_BASE_URL.startsWith('https') ? 'wss' : 'ws';
        const wsUrl = API_BASE_URL.replace(/^http(s)?:\/\//, '') + '/admin/ws/revenue';
        const ws = new WebSocket(`${wsProtocol}://${wsUrl}`);

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'revenue_update') {
                setRevenue(prev => prev + data.amount);
                setLastUpdate({ amount: data.amount, timestamp: data.timestamp });
            }
        };

        return () => ws.close();
    }, []);

    return (
        <Card className="relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10">
                 <DollarSign className="h-24 w-24" />
             </div>
             <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue (Live)</CardTitle>
                <div className="flex items-center gap-1 text-green-500 animate-pulse">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-[10px] uppercase font-bold">Live</span>
                </div>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold flex items-center gap-2">
                    ₹{revenue.toLocaleString()}
                    <AnimatePresence>
                        {lastUpdate && (
                            <motion.span
                                key={revenue} // Trigger animation on change
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="text-xs font-medium text-green-500 flex items-center"
                            >
                                <TrendingUp className="h-3 w-3 mr-1" />
                                +₹{lastUpdate.amount}
                            </motion.span>
                        )}
                    </AnimatePresence>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                    Updated real-time via secure WebSocket
                </p>
            </CardContent>
        </Card>
    );
};
