
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import CameraCapture from '@/components/CameraCapture';
import { useScanStore } from '@/store/scanStore';
import { ArrowLeft, Check, Shield, Info, Lock, Calendar, Plus, FileText, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { endpoints } from '@/lib/api';

const ScanPage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [showCamera, setShowCamera] = useState(false);
  const [hasConsented, setHasConsented] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [scannedImages, setScannedImages] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const { 
    setResult,
    reset 
  } = useScanStore();

  // Cleanup on unmount
  useEffect(() => {
    return () => reset();
  }, [reset]);

  const handleConsent = async () => {
    setHasConsented(true);
    // Create session immediately or on first scan? 
    // Let's create it now to be ready
    try {
      const userId = localStorage.getItem('zovida_user_id') || '1';
      const formData = new FormData();
      formData.append('user_id', userId);

      const res = await fetch(endpoints.merge.createSession, {
        method: 'POST',
        body: formData
      });
      
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || "Failed to create session");
      }
      
      const data = await res.json();
      setSessionId(data.session_id);
      setShowCamera(true);
    } catch (error) {
      console.error("Scan Session Error:", error);
      toast.error("Failed to start scanning session", {
        description: (error as Error).message
      });
    }
  };

  const handleCapture = async (imageData: string) => {
    setShowCamera(false);
    setIsProcessing(true);

    if (!sessionId) {
       toast.error("Please upload the right prescription");
       setIsProcessing(false);
       navigate('/');
       return;
    }

    try {
      // Upload to backend
      const res = await fetch(imageData);
      const blob = await res.blob();
      const formData = new FormData();
      formData.append('file', blob, 'prescription.jpg');

      const uploadRes = await fetch(endpoints.merge.addPrescription(sessionId), {
        method: 'POST',
        body: formData
      });

      if (!uploadRes.ok) throw new Error("Failed to upload prescription");

      setScannedImages(prev => [...prev, imageData]);
      toast.success(`Prescription ${scannedImages.length + 1} added`);
    } catch (error) {
      console.error(error);
      toast.error("Please upload the right prescription");
      navigate('/');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFinish = async () => {
    if (!sessionId || scannedImages.length === 0) return;
    
    setIsProcessing(true);
    try {
      const res = await fetch(endpoints.merge.computeRisk(sessionId), {
        method: 'POST'
      });
      
      if (!res.ok) throw new Error("Analysis failed");
      
      const data = await res.json();
      
      // Transform result to match frontend AnalysisResult type if needed
      // The backend returns { list_id, risk_score, report: {...} }
      // We need to ensure 'report' matches 'AnalysisResult' structure or adapt it.
      // Based on my backend implementation, 'report' is the full analysis result.
      
      // We need to inject the list_id or session_id into the result for reference
      const finalResult = {
        ...data.report,
        id: data.list_id.toString(), // Use list_id as the ID for history/passport
        timestamp: new Date(),
      };

      setResult(finalResult);
      navigate('/results');
    } catch (error) {
      toast.error("Failed to generate report");
      setIsProcessing(false);
    }
  };

  const handleAddMore = () => {
    setShowCamera(true);
  };

  const handleClose = () => {
    reset();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 relative overflow-hidden pb-[env(safe-area-inset-bottom,0px)] pt-[env(safe-area-inset-top,0px)]">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-accent/10 rounded-full blur-[120px] animate-pulse delay-1000" />
      </div>

      <AnimatePresence mode="wait">
        {!hasConsented && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/40 backdrop-blur-xl"
          >
             <motion.div
               initial={{ y: "100%", opacity: 0 }}
               animate={{ y: 0, opacity: 1 }}
               exit={{ y: "100%", opacity: 0 }}
               transition={{ type: "spring", damping: 25, stiffness: 200 }}
               className="w-full max-w-md mt-auto md:mt-0"
             >
               <Card className="border-none shadow-[0_30px_60px_rgba(0,0,0,0.15)] dark:shadow-[0_30px_60px_rgba(0,0,0,0.4)] bg-white/95 dark:bg-slate-900/95 rounded-t-[2.5rem] md:rounded-3xl overflow-hidden">
                 <CardHeader className="text-center pb-1 pt-8 px-6">
                   <div className="mx-auto bg-gradient-to-br from-primary to-primary/60 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-2xl shadow-primary/30 rotate-3">
                     <Shield className="w-8 h-8 text-white" />
                   </div>
                   <CardTitle className="text-2xl font-black tracking-tight mb-1">{t('scan.consent.title')}</CardTitle>
                   <CardDescription className="text-sm font-medium px-2 text-slate-500 dark:text-slate-400">
                     {t('scan.consent.desc')}
                   </CardDescription>
                 </CardHeader>
                 <CardContent className="space-y-3 px-8 py-6">
                   {[
                     { icon: Lock, color: "text-blue-500", bg: "bg-blue-500/10", text: t('scan.consent.point1') },
                     { icon: Info, color: "text-amber-500", bg: "bg-amber-500/10", text: t('scan.consent.point2') },
                     { icon: Check, color: "text-green-500", bg: "bg-green-500/10", text: t('scan.consent.point3') }
                   ].map((item, i) => (
                     <motion.div 
                       key={i} 
                       initial={{ opacity: 0, x: -20 }}
                       animate={{ opacity: 1, x: 0 }}
                       transition={{ delay: 0.1 + i * 0.1 }}
                       className="flex gap-4 items-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 transition-all hover:scale-[1.01]"
                     >
                       <div className={`shrink-0 ${item.bg} rounded-xl p-2`}>
                         <item.icon className={`w-4 h-4 ${item.color}`} />
                       </div>
                       <p className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-tight">{item.text}</p>
                     </motion.div>
                   ))}
                 </CardContent>
                 <CardFooter className="flex flex-col gap-3 p-8 pt-1 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] md:pb-8">
                   <Button 
                     className="w-full h-14 bg-primary hover:bg-primary/90 rounded-2xl text-lg font-black shadow-2xl shadow-primary/25 transition-all active:scale-95 group" 
                     size="lg" 
                     onClick={handleConsent}
                   >
                     <span>{t('scan.agree')}</span>
                     <ArrowLeft className="w-5 h-5 ml-2 rotate-180 transition-transform group-hover:translate-x-1" />
                   </Button>
                   <Button 
                    variant="ghost" 
                    className="w-full h-12 rounded-xl font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-xs"
                    onClick={handleClose}
                  >
                    Cancel
                  </Button>
                 </CardFooter>
               </Card>
             </motion.div>
          </motion.div>
        )}

        {hasConsented && showCamera && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black"
          >
            <CameraCapture
              onCapture={handleCapture}
              onClose={() => {
                if (scannedImages.length > 0) setShowCamera(false);
                else handleClose();
              }}
            />
          </motion.div>
        )}

        {/* Review Scanned Images & Add More */}
        {hasConsented && !showCamera && scannedImages.length > 0 && (
           <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           className="fixed inset-0 z-50 flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-4"
         >
           <Card className="w-full max-w-md shadow-xl border-none">
             <CardHeader className="text-center">
               <div className="mx-auto bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                 <FileText className="w-8 h-8 text-primary" />
               </div>
               <CardTitle className="text-2xl font-bold">{scannedImages.length} Prescription{scannedImages.length > 1 ? 's' : ''} Scanned</CardTitle>
               <CardDescription>
                 Review your scans. You can add up to 5 prescriptions to merge them into a single safety passport.
               </CardDescription>
             </CardHeader>
             <CardContent>
                <div className="grid grid-cols-3 gap-2 mb-6">
                    {scannedImages.map((img, i) => (
                        <div key={i} className="relative aspect-[3/4] rounded-lg overflow-hidden border border-slate-200">
                            <img src={img} alt={`Scan ${i+1}`} className="object-cover w-full h-full" />
                            <div className="absolute top-1 right-1 bg-black/50 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                                #{i+1}
                            </div>
                        </div>
                    ))}
                    {scannedImages.length < 5 && (
                        <button 
                            onClick={handleAddMore}
                            className="aspect-[3/4] rounded-lg border-2 border-dashed border-slate-200 hover:border-primary/50 flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-primary transition-colors bg-slate-50 hover:bg-slate-50/50"
                        >
                            <Plus className="w-6 h-6" />
                            <span className="text-xs font-medium">Add Page</span>
                        </button>
                    )}
                </div>
             </CardContent>
             <CardFooter className="flex flex-col gap-3">
               <Button 
                 className="w-full h-12 text-lg font-bold" 
                 onClick={handleFinish}
                 disabled={isProcessing}
               >
                 {isProcessing ? (
                    <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Analyzing...
                    </>
                 ) : (
                    <>
                        <Check className="w-5 h-5 mr-2" />
                        Generate Safety Passport
                    </>
                 )}
               </Button>
               <Button variant="ghost" className="text-muted-foreground" onClick={handleClose} disabled={isProcessing}>
                 Cancel
               </Button>
             </CardFooter>
           </Card>
         </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ScanPage;
