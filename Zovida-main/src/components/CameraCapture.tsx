import { useRef, useState, useEffect } from 'react';
import { Camera, Upload, X, RotateCcw, Check, Sparkles, AlertTriangle, Pill, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { useScanStore } from '@/store/scanStore';

interface CameraCaptureProps {
  onCapture: (imageData: string) => void;
  onClose: () => void;
}

const CameraCapture = ({ onCapture, onClose }: CameraCaptureProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);

  // Auto-start camera on mount
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  // Handle stream assignment when video element is ready
  useEffect(() => {
    if (isCameraActive && stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [isCameraActive, stream]);

  const startCamera = async () => {
    try {
      setIsCameraActive(true); // Set this first to ensure video element is rendered
      
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment', 
          width: { ideal: 1920 }, 
          height: { ideal: 1080 } 
        }
      });
      
      streamRef.current = mediaStream;
      setStream(mediaStream);
      setError(null);
    } catch (err) {
      console.error('Camera error:', err);
      setIsCameraActive(false);
      setError('Camera access denied. Please use file upload instead.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setStream(null);
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        setCapturedImage(imageData);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCapturedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const retake = () => {
    setCapturedImage(null);
    startCamera();
  };

  const confirmCapture = () => {
    if (capturedImage) {
      onCapture(capturedImage);
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 bg-background"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 p-4 flex justify-between items-center bg-gradient-to-b from-background to-transparent pt-[calc(1rem+env(safe-area-inset-top,0px))]">
        <Button variant="ghost" size="icon" onClick={onClose} className="h-11 w-11 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100">
          <X size={24} />
        </Button>
        <h2 className="font-semibold">Scan Prescription</h2>
        <div className="w-12" />
      </div>

      <canvas ref={canvasRef} className="hidden" />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileUpload}
      />

      <div className="h-full pt-[calc(4rem+env(safe-area-inset-top,0px))] pb-[calc(8rem+env(safe-area-inset-bottom,0px))] flex flex-col">
        {/* Camera/Preview Area */}
        <div className="flex-1 relative bg-foreground/5 rounded-3xl mx-4 overflow-hidden">
          <AnimatePresence mode="wait">
            {capturedImage ? (
              <motion.img
                key="preview"
                src={capturedImage}
                alt="Captured prescription"
                className="w-full h-full object-contain"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              />
            ) : isCameraActive ? (
              <motion.div
                key="camera"
                className="relative w-full h-full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                {/* AR Overlays - Removed per user request */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                   {/* Scan frame overlay */}
                  <div className="absolute inset-8 border-2 border-dashed border-accent/50 rounded-2xl pointer-events-none">
                    <motion.div
                      className="absolute left-0 right-0 h-0.5 bg-accent shadow-glow"
                      animate={{ top: ['0%', '100%', '0%'] }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                    />
                  </div>
                  <p className="absolute bottom-4 left-0 right-0 text-center text-sm text-muted-foreground">
                    Position the prescription within the frame
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="placeholder"
                className="w-full h-full flex flex-col items-center justify-center p-8 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div 
                  className="w-24 h-24 rounded-3xl bg-secondary flex items-center justify-center mb-6 cursor-pointer hover:bg-secondary/80 transition-colors active:scale-95"
                  onClick={startCamera}
                >
                  <Camera size={40} className="text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Capture or Upload</h3>
                <p className="text-muted-foreground text-sm mb-6">
                  Take a photo of your prescription or upload an existing image
                </p>
                {error && (
                  <p className="text-danger text-sm mb-4">{error}</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Action Buttons */}
        <div className="absolute bottom-0 left-0 right-0 p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] bg-gradient-to-t from-background via-background to-transparent">
          {capturedImage ? (
            <div className="flex gap-4">
              <Button 
                variant="outline" 
                size="lg" 
                className="flex-1 h-14 rounded-2xl font-bold"
                onClick={retake}
              >
                <RotateCcw size={20} className="mr-2" />
                Retake
              </Button>
              <Button 
                variant="scan" 
                size="lg" 
                className="flex-1 h-14 rounded-2xl font-bold"
                onClick={confirmCapture}
              >
                <Check size={20} className="mr-2" />
                Analyze
              </Button>
            </div>
          ) : (
            <div className="flex gap-4">
              <Button
                variant="outline"
                size="lg"
                className="flex-1 h-14 rounded-2xl font-bold"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={20} className="mr-2" />
                Upload
              </Button>
              <Button
                variant="scan"
                size="lg"
                className="flex-1 h-14 rounded-2xl font-bold"
                onClick={isCameraActive ? capturePhoto : startCamera}
              >
                <Camera size={20} className="mr-2" />
                {isCameraActive ? 'Capture' : 'Camera'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default CameraCapture;
