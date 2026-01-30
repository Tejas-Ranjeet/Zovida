import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FullScreenLoader from '@/components/marketplace/FullScreenLoader';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw } from 'lucide-react';

const MarketplaceLoadingPage = () => {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const initiateLoading = async () => {
    setError(null);
    try {
      // simulate async preparation
      const randomDelay = Math.floor(Math.random() * (1500 - 800 + 1) + 800);
      
      // We can also check/refresh location here if needed
      // const locationPromise = currentLocation ? Promise.resolve() : new Promise(resolve => setTimeout(resolve, 500));
      
      await new Promise(resolve => setTimeout(resolve, randomDelay));

      // Simulate a rare error (e.g., 1% chance) for demonstration of error handling
      if (Math.random() < 0.01) {
        throw new Error("Failed to initialize marketplace resources.");
      }

      navigate('/marketplace', { replace: true });
    } catch (err) {
      console.error("Marketplace loading error:", err);
      setError("We encountered a temporary issue while setting up the marketplace.");
    }
  };

  useEffect(() => {
    initiateLoading();
  }, []);

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#0B1120] relative overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-red-600/10 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="text-center space-y-6 max-w-md relative z-10">
          <div className="bg-red-500/10 border border-red-500/20 p-5 rounded-full w-20 h-20 flex items-center justify-center mx-auto backdrop-blur-sm">
            <AlertCircle className="h-10 w-10 text-red-400" />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white tracking-tight">Connection Interrupted</h2>
            <p className="text-slate-400 leading-relaxed">{error}</p>
          </div>
          
          <div className="flex flex-col gap-3 pt-4">
            <Button onClick={initiateLoading} className="gap-2 bg-blue-600 hover:bg-blue-500 text-white border-none shadow-lg shadow-blue-900/20 h-12 rounded-xl">
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>
            <Button variant="ghost" onClick={() => navigate('/')} className="text-slate-400 hover:text-white hover:bg-slate-800/50">
              Return Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <FullScreenLoader 
      loadingText="Loading Marketplace"
      subTexts={[
        "Finding nearby pharmacies...",
        "Checking medicine availability...",
        "Verifying latest prices...",
        "Preparing your personalized store..."
      ]}
    />
  );
};

export default MarketplaceLoadingPage;
