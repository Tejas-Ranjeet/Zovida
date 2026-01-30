import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CheckCircle2, ArrowRight, Package } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import confetti from 'canvas-confetti';

const OrderSuccessPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    // Fire confetti on mount
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min: number, max: number) => {
      return Math.random() * (max - min) + min;
    };

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      // since particles fall down, start a bit higher than random
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-4">
      {/* Confetti is handled by canvas-confetti which creates its own canvas */}
      
      <Card className="max-w-md w-full shadow-lg border-slate-200 dark:border-slate-800 text-center overflow-hidden">
        <div className="bg-green-50 dark:bg-green-900/20 py-8 flex justify-center">
          <div className="h-24 w-24 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center animate-in zoom-in duration-500">
            <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-400" />
          </div>
        </div>
        
        <CardHeader>
          <CardTitle className="text-2xl font-black text-slate-900 dark:text-white">Order Placed Successfully!</CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <p className="text-slate-500 dark:text-slate-400">
            Thank you for your purchase. Your order has been received and is being processed by our pharmacy partners.
          </p>
          
          <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-4 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Order ID</span>
            <span className="text-lg font-bold font-mono text-slate-900 dark:text-white">#{id}</span>
          </div>
        </CardContent>
        
        <CardFooter className="flex flex-col gap-3 pb-8">
          <Button 
            className="w-full gap-2" 
            size="lg" 
            onClick={() => navigate(`/order/${id}`)}
          >
            <Package size={18} /> Track Order
          </Button>
          <Button 
            variant="outline" 
            className="w-full gap-2" 
            onClick={() => navigate('/marketplace-loading')}
          >
            Continue Shopping <ArrowRight size={16} />
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default OrderSuccessPage;
