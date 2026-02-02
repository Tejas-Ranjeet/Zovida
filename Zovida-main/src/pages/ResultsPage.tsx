import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import ZovidaLogo from '@/components/ZovidaLogo';
import RiskIndicator from '@/components/RiskIndicator';
import MedicineCard from '@/components/MedicineCard';
import InteractionCard from '@/components/InteractionCard';
import DoctorRatingCard from '@/components/DoctorRatingCard';
import BeforeAfterSlider from '@/components/BeforeAfterSlider';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { useScanStore } from '@/store/scanStore';
import { useReminderStore } from '@/store/reminderStore';
import { 
  ArrowLeft, 
  RotateCcw, 
  Lightbulb, 
  Pill,
  AlertTriangle,
  Share2,
  Volume2,
  VolumeX,
  FileText,
  MessageCircle,
  Download,
  Calendar,
  ExternalLink,
  CheckCircle2,
  ShieldCheck,
  Plus,
  Bell,
  Activity,
  Zap,
  Info,
  Users,
  Scan,
  Clock,
  ShieldAlert,
  HelpCircle,
  Flame,
  Globe,
  Stethoscope,
  UtensilsCrossed,
  Beer,
  ChevronDown, 
  ChevronUp, 
  History, 
  AlertCircle,
  XCircle,
  Briefcase,
  HeartHandshake,
  Home
} from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { jsPDF } from 'jspdf';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import ManualEntryModal from '@/components/ManualEntryModal';
import BottomNav from '@/components/BottomNav';
import Header from '@/components/Header';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import MedicationSafetyPassport from '@/components/MedicationSafetyPassport';

import { translateText, translateBatch } from '@/services/translateService';

const ResultsPage = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { result, capturedImage, reset, clearResult, requestPharmacistReview } = useScanStore();
  const { addReminder } = useReminderStore();
  const [displayResult, setDisplayResult] = useState<any>(null);
  const [isTranslating, setIsTranslating] = useState(false);

  // Sync displayResult with store result initially
  useEffect(() => {
    if (result) {
      setDisplayResult(result);
    }
  }, [result]);

  // Handle Translation
  useEffect(() => {
    const performTranslation = async () => {
      if (!result) return;
      
      if (i18n.language === 'en') {
        setDisplayResult(result);
        return;
      }

      setIsTranslating(true);
      try {
        // Deep clone to avoid mutating store
        const newResult = JSON.parse(JSON.stringify(result));

        // 1. Translate Summary & AI Explanation
        if (newResult.summary) {
          newResult.summary = await translateText(newResult.summary, i18n.language);
        }
        if (newResult.aiExplanation) {
          newResult.aiExplanation = await translateText(newResult.aiExplanation, i18n.language);
        }
        if (newResult.simpleExplanation) {
          newResult.simpleExplanation = await translateText(newResult.simpleExplanation, i18n.language);
        }

        // 2. Translate Medicine details
        if (newResult.medicines && newResult.medicines.length > 0) {
          const medNames = newResult.medicines.map((m: any) => m.name);
          const medWarnings = newResult.medicines.map((m: any) => m.warning || "");
          
          // We might not want to translate names as they are medical terms, but let's translate warnings
          const translatedWarnings = await translateBatch(medWarnings.filter((w: string) => w), i18n.language);
          
          let warnIndex = 0;
          newResult.medicines.forEach((med: any) => {
            if (med.warning) {
              med.warning = translatedWarnings[warnIndex];
              warnIndex++;
            }
          });
        }

        // 3. Translate Interactions
        if (newResult.interactions && newResult.interactions.length > 0) {
           const descriptions = newResult.interactions.map((i: any) => i.description);
           const recommendations = newResult.interactions.map((i: any) => i.recommendation);
           
           const translatedDesc = await translateBatch(descriptions, i18n.language);
           const translatedRec = await translateBatch(recommendations, i18n.language);
           
           newResult.interactions.forEach((inter: any, idx: number) => {
             inter.description = translatedDesc[idx];
             inter.recommendation = translatedRec[idx];
           });
        }

        // 4. Translate Side Effects & Emergency Signs
        if (newResult.sideEffects && newResult.sideEffects.length > 0) {
          newResult.sideEffects = await translateBatch(newResult.sideEffects, i18n.language);
        }
        if (newResult.emergencySigns && newResult.emergencySigns.length > 0) {
          newResult.emergencySigns = await translateBatch(newResult.emergencySigns, i18n.language);
        }

        // 5. Translate Lifestyle Warnings
        if (newResult.lifestyleWarnings && newResult.lifestyleWarnings.length > 0) {
          const warnings = newResult.lifestyleWarnings.map((w: any) => w.warning);
          const impacts = newResult.lifestyleWarnings.map((w: any) => w.impact);
          
          const translatedWarnings = await translateBatch(warnings, i18n.language);
          const translatedImpacts = await translateBatch(impacts, i18n.language);
          
          newResult.lifestyleWarnings.forEach((w: any, idx: number) => {
            w.warning = translatedWarnings[idx];
            w.impact = translatedImpacts[idx];
          });
        }

        setDisplayResult(newResult);
      } catch (error) {
        console.error("Translation error in ResultsPage:", error);
        // Fallback to original
        setDisplayResult(result);
      } finally {
        setIsTranslating(false);
      }
    };

    performTranslation();
  }, [result, i18n.language]);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [isSimpleLanguage, setIsSimpleLanguage] = useState(false);
  const [isTrustOpen, setIsTrustOpen] = useState(false);
  const [showClinicalStance, setShowClinicalStance] = useState(false);
  const [isPassportOpen, setIsPassportOpen] = useState(false);

  useEffect(() => {
    if (!result) {
      navigate('/');
    }
    
    const handleOpenManual = () => setIsManualModalOpen(true);
    window.addEventListener('open-manual-entry', handleOpenManual);

    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      window.removeEventListener('open-manual-entry', handleOpenManual);
    };
  }, [result, navigate]);

  if (!displayResult) {
    return null;
  }

  const handleAddAllToReminders = () => {
    displayResult.medicines.forEach(med => {
      addReminder({
        medicineName: med.name,
        dosage: med.dosage,
        time: "08:00 AM", // Default time
        days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      });
    });
    toast.success("All medications added to your schedule!");
  };

  const handleAddSingleReminder = (med: any) => {
    addReminder({
      medicineName: med.name,
      dosage: med.dosage,
      time: "08:00 AM",
      days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    });
    toast.success(`${med.name} added to schedule`);
  };

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) {
      toast.error("Text-to-speech not supported in this browser");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const text = displayResult.summary || `
      Analysis Result. Risk Level: ${displayResult.overallRisk}. 
      ${displayResult.aiExplanation}
      ${displayResult.interactions.length > 0 ? `Found ${displayResult.interactions.length} interactions.` : ''}
    `;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  // Safe check for valid result data
  if (!displayResult.medicines || !displayResult.interactions) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8">
          <p className="text-gray-500">Loading analysis...</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate('/')}>
            Return Home
          </Button>
        </div>
      </div>
    );
  }

  const handleNewScan = () => {
    clearResult();
    navigate('/scan');
  };

  const handleGoHome = () => {
    reset();
    navigate('/');
  };

  const handleConsultDoctor = () => {
    navigate('/doctors');
  };

  const handleSeeAllDoctors = () => {
    navigate('/doctors');
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(12, 61, 110);
    doc.text("Zovida Medical Assistant", 20, 20);
    
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text("Analysis Report", 20, 35);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 42);
    
    doc.setDrawColor(200, 200, 200);
    doc.line(20, 45, 190, 45);
    
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text("Overall Risk Assessment:", 20, 55);
    
    const riskColor = displayResult.overallRisk === 'danger' ? [220, 38, 38] : displayResult.overallRisk === 'caution' ? [217, 119, 6] : [22, 163, 74];
    doc.setTextColor(riskColor[0], riskColor[1], riskColor[2]);
    doc.text(displayResult.overallRisk.toUpperCase(), 80, 55);
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text("AI Explanation:", 20, 65);
    const splitText = doc.splitTextToSize(displayResult.aiExplanation, 170);
    doc.text(splitText, 20, 75);
    
    doc.save("zovida-medical-report.pdf");
    toast.success("Medical Report Downloaded");
  };

  const handleWhatsAppShare = () => {
    const text = `*Zovida Medical Analysis Report*%0A%0ADate: ${new Date().toLocaleDateString()}%0ARisk Level: ${displayResult.overallRisk.toUpperCase()}%0A%0A*Analysis:*%0A${displayResult.aiExplanation}%0A%0A_Powered by Zovida AI Assistant_`;
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-[calc(8rem+env(safe-area-inset-bottom,0px))] md:pb-24 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[10%] right-[-10%] w-[60%] h-[60%] bg-accent/10 rounded-full blur-[150px] animate-pulse delay-1000" />
        <div className="absolute top-[30%] right-[10%] w-[30%] h-[30%] bg-safe/5 rounded-full blur-[100px] animate-pulse delay-700" />
      </div>

      <Header 
        showBack 
        title={t('results.title')} 
        onManualEntry={() => setIsManualModalOpen(true)}
        rightContent={
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={handleSpeak}
              className={cn(
                "rounded-2xl h-10 w-10 transition-all", 
                isSpeaking ? "text-primary animate-pulse bg-primary/10" : "hover:bg-primary/10 hover:text-primary dark:hover:text-primary"
              )}
            >
              {isSpeaking ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </Button>
            <div className="flex gap-2">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleExportPDF} 
                title={t('results.export.pdf')} 
                className="rounded-2xl h-10 w-10 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <FileText size={18} className="text-slate-600 dark:text-slate-400" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleWhatsAppShare} 
                title={t('results.share.whatsapp')} 
                className="rounded-2xl h-10 w-10 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" width="18" height="18" fill="#25D366"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7 .9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-4-10.5-6.7z"/></svg>
              </Button>
            </div>
          </div>
        }
      />

      <MedicationSafetyPassport 
        isOpen={isPassportOpen} 
        onClose={() => setIsPassportOpen(false)} 
        result={displayResult} 
      />

      <main className="container max-w-4xl px-4 pt-28 pb-6 space-y-8">
        {/* Interaction Summary & Urgency Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-4"
        >
          <Card 
            className={cn(
              "overflow-hidden border-none shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] rounded-2xl",
              displayResult.overallRisk === 'safe' ? "bg-white/80 dark:bg-slate-900/80" :
              displayResult.overallRisk === 'caution' ? "bg-white/80 dark:bg-slate-900/80" :
              "bg-white/80 dark:bg-slate-900/80"
            )}
          >
            <CardContent className="p-0">
              <div className="flex flex-col md:flex-row">
                <div className={cn(
                  "p-5 flex-1 flex flex-col sm:flex-row items-center gap-5",
                  displayResult.overallRisk === 'safe' ? "bg-green-500/5" :
                  displayResult.overallRisk === 'caution' ? "bg-amber-500/5" :
                  "bg-red-500/5"
                )}>
                  <div className="relative">
                    <div className={cn(
                      "absolute inset-0 rounded-full blur-xl opacity-30",
                      displayResult.overallRisk === 'safe' ? "bg-green-500" :
                      displayResult.overallRisk === 'caution' ? "bg-amber-500" :
                      "bg-red-500"
                    )} />
                    <RiskIndicator level={displayResult.overallRisk} size="sm" showLabel={false} />
                  </div>
                  <div className="text-center sm:text-left">
                    <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white mb-0.5 tracking-tight">
                      {displayResult.overallRisk === 'safe' && 'All Clear!'}
                      {displayResult.overallRisk === 'caution' && 'Use Caution'}
                      {displayResult.overallRisk === 'danger' && 'Danger Detected'}
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 font-bold text-xs">
                      {displayResult.overallRisk === 'safe' && 'No harmful interactions found'}
                      {displayResult.overallRisk === 'caution' && 'Potential interaction needs monitoring'}
                      {displayResult.overallRisk === 'danger' && 'Dangerous interaction detected'}
                    </p>
                    {/* Review Badges */}
                    <div className="flex gap-2 mt-2">
                      {displayResult.doctorReview?.completed && displayResult.doctorReview.reviewer && (
                        <Badge className="bg-blue-600 text-white border-none font-bold text-[8px] tracking-widest uppercase px-3 py-1 rounded-full">
                          Reviewed by Doctor
                        </Badge>
                      )}
                      {displayResult.pharmacistReview?.completed && displayResult.pharmacistReview.reviewer && (
                        <Badge className="bg-purple-600 text-white border-none font-bold text-[8px] tracking-widest uppercase px-3 py-1 rounded-full">
                          Reviewed by Pharmacist
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                
                {displayResult.safetyTimeline && (
                  <div className={cn(
                    "p-5 md:w-64 flex flex-col justify-center border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800",
                    displayResult.safetyTimeline.urgency === 'Immediate' ? "bg-red-500/10" : 
                    displayResult.safetyTimeline.urgency === 'Soon' ? "bg-amber-500/10" : "bg-green-500/10"
                  )}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className={cn(
                        "p-1.5 rounded-lg bg-white/50 dark:bg-slate-900/50",
                        displayResult.safetyTimeline.urgency === 'Immediate' ? "text-red-600" : 
                        displayResult.safetyTimeline.urgency === 'Soon' ? "text-amber-600" : "text-green-600"
                      )}>
                        <Clock size={14} className="animate-pulse" />
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">Safety Timeline</span>
                    </div>
                    <p className="text-xs font-black leading-tight mb-3 text-slate-900 dark:text-white">
                      {displayResult.safetyTimeline.message}
                    </p>
                    <Badge variant="outline" className={cn(
                      "w-fit border-none px-2.5 py-1 font-black text-[8px] uppercase tracking-widest rounded-full",
                      displayResult.safetyTimeline.urgency === 'Immediate' ? "bg-red-500 text-white" : 
                      displayResult.safetyTimeline.urgency === 'Soon' ? "bg-amber-500 text-white" : "bg-green-500 text-white"
                    )}>
                      {displayResult.safetyTimeline.urgency === 'Immediate' ? 'Urgent Action' : 
                       displayResult.safetyTimeline.urgency === 'Soon' ? 'Action Required' : 'Routine Monitoring'}
                    </Badge>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Button 
            onClick={() => setIsPassportOpen(true)}
            className="w-full h-12 rounded-2xl bg-gradient-to-r from-primary via-blue-600 to-indigo-600 text-white font-black text-sm shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all active:scale-[0.98] flex items-center justify-center gap-3 border-none"
          >
            <Globe className="animate-pulse" size={18} />
            Create Medication Safety Passport™
            <div className="ml-auto bg-white/20 px-2 py-0.5 rounded text-[9px] uppercase tracking-widest">Global</div>
          </Button>
        </motion.div>

        {/* Visual Proof Slider */}
        {capturedImage && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between px-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-xl text-primary rotate-3 shadow-lg shadow-primary/5">
                  <Scan size={18} />
                </div>
                <div>
                  <h3 className="text-base font-black tracking-tight text-slate-900 dark:text-white">Visual Verification</h3>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">Raw capture vs. AI interpretation</p>
                </div>
              </div>
              <Badge className="bg-primary text-white border-none font-black text-[8px] tracking-widest uppercase px-3 py-1 rounded-full shadow-lg shadow-primary/20">
                Interactive
              </Badge>
            </div>
            
            <div className="rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.1)] border-2 border-white dark:border-slate-900 bg-white dark:bg-slate-900">
              <BeforeAfterSlider 
                beforeImage={capturedImage} 
                detectedMedicines={displayResult?.medicines.map((m: any) => m.name)}
                overallRisk={displayResult?.overallRisk}
              />
            </div>
            
            <div className="flex justify-center">
              <div className="bg-slate-100 dark:bg-slate-800/50 px-4 py-1.5 rounded-full flex items-center gap-2">
                <Info size={12} className="text-primary" />
                <p className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                  Slide to reveal AI detection layers
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* AI Explanation Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border-none shadow-[0_20px_50px_rgba(0,0,0,0.05)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.25)] bg-white/95 dark:bg-slate-900/95 rounded-2xl overflow-hidden">
            <CardHeader className="p-5 pb-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-500/10 rounded-xl text-amber-600 rotate-6 shadow-lg shadow-amber-500/5">
                    <Lightbulb size={18} />
                  </div>
                  <div>
                    <CardTitle className="text-base font-black tracking-tight text-slate-900 dark:text-white">
                      {isSimpleLanguage ? 'Simplified Summary' : 'AI Safety Analysis'}
                    </CardTitle>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">Deep-learning clinical insights</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
                  <span className="text-[8px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 px-1">
                    {isSimpleLanguage ? 'Simple' : 'Expert'}
                  </span>
                  <Switch 
                    checked={isSimpleLanguage} 
                    onCheckedChange={setIsSimpleLanguage}
                    className="data-[state=checked]:bg-primary scale-[0.65]"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-5 pt-1">
              <div className="relative p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="absolute -left-1 top-4 bottom-4 w-1 bg-primary rounded-full" />
                <p className="text-sm font-bold leading-relaxed italic text-slate-800 dark:text-slate-200 pl-3">
                  "{isSimpleLanguage 
                    ? (displayResult.simpleExplanation || displayResult.aiExplanation) 
                    : displayResult.aiExplanation
                  }"
                </p>
              </div>
              
              {displayResult.existing_medications_checked && (
                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-500/10 rounded-xl flex items-center gap-2 border border-blue-100 dark:border-blue-500/20">
                  <div className="text-blue-600 dark:text-blue-400">
                    <Info size={16} />
                  </div>
                  <p className="text-sm font-medium text-blue-800 dark:text-blue-300">
                    Checked against your existing medications from previous doctor visits
                  </p>
                </div>
              )}
              
              {/* Pharmacist Safety Review Request Button */}
              {displayResult.overallRisk === 'danger' && (!displayResult.pharmacistReview || !displayResult.pharmacistReview.requested) && (
                <div className="mt-4">
                  <Button
                    onClick={() => {
                      requestPharmacistReview();
                      toast.info("Pharmacist review requested! We'll notify you when complete.");
                    }}
                    className="w-full h-12 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-black text-sm shadow-xl shadow-purple-200 dark:shadow-purple-900 transition-all active:scale-[0.98] flex items-center justify-center gap-3 border-none"
                  >
                    <ShieldCheck size={18} />
                    Request Pharmacist Safety Review
                  </Button>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 text-center mt-2">
                    Share only medicine names, dosages and interaction summary. No personal diagnosis shared.
                  </p>
                </div>
              )}
              
              {/* Show pharmacist review status if requested */}
              {displayResult.pharmacistReview?.requested && !displayResult.pharmacistReview.completed && (
                <div className="mt-4 p-3 bg-purple-50 dark:bg-purple-500/10 rounded-xl flex items-center gap-2 border border-purple-100 dark:border-purple-500/20">
                  <div className="text-purple-600 dark:text-purple-400">
                    <Clock size={16} />
                  </div>
                  <p className="text-sm font-medium text-purple-800 dark:text-purple-300">
                    Pharmacist review requested. Please check back later.
                  </p>
                </div>
              )}
              
              {/* Show pharmacist review details if completed */}
              {displayResult.pharmacistReview?.completed && displayResult.pharmacistReview.reviewer && (
                <div className="mt-4 p-4 bg-purple-50 dark:bg-purple-500/10 rounded-xl border border-purple-100 dark:border-purple-500/20 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="text-purple-600 dark:text-purple-400">
                      <ShieldCheck size={16} />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-purple-900 dark:text-purple-100">
                        Reviewed by {displayResult.pharmacistReview.reviewer.name} ({displayResult.pharmacistReview.reviewer.role})
                      </h4>
                      <p className="text-xs text-purple-700 dark:text-purple-300">
                        {new Date(displayResult.pharmacistReview.reviewer.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  {displayResult.pharmacistReview.notes && (
                    <p className="text-sm text-purple-800 dark:text-purple-300 pl-6">
                      {displayResult.pharmacistReview.notes}
                    </p>
                  )}
                </div>
              )}
              
              {displayResult.extractedText && (
                <Collapsible className="mt-4">
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="sm" className="w-full flex items-center justify-between p-3 h-auto bg-slate-50 dark:bg-slate-800/50 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-slate-500" />
                        <span className="text-xs font-bold text-slate-500">View Extracted Text</span>
                      </div>
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-2">
                    <div className="p-4 rounded-xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800">
                      <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 whitespace-pre-wrap leading-relaxed">
                        {displayResult.extractedText}
                      </p>
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                {/* Common Side Effects */}
                {displayResult.sideEffects && displayResult.sideEffects.length > 0 && (
                  <div className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/10 space-y-3">
                    <h4 className="text-[9px] font-black uppercase tracking-[0.15em] flex items-center gap-2 text-orange-600 dark:text-orange-400">
                      <div className="p-1.5 bg-orange-500/10 rounded-md"><Flame size={12} /></div>
                      Side Effects
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {displayResult.sideEffects.map((effect: string, i: number) => (
                        <Badge key={i} variant="secondary" className="bg-white dark:bg-slate-800 text-[9px] font-bold border border-orange-500/10 px-2 py-0.5 rounded-md shadow-sm">
                          {effect}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Emergency Signs */}
                {displayResult.emergencySigns && displayResult.emergencySigns.length > 0 && (
                  <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/10 space-y-3">
                    <h4 className="text-[9px] font-black uppercase tracking-[0.15em] flex items-center gap-2 text-red-600 dark:text-red-400">
                      <div className="p-1.5 bg-red-500/10 rounded-md"><ShieldAlert size={12} /></div>
                      Warning Signs
                    </h4>
                    <ul className="space-y-1.5">
                      {displayResult.emergencySigns.map((sign: string, i: number) => (
                        <li key={i} className="text-[10px] flex items-center gap-2 font-bold text-red-700 dark:text-red-400/90">
                          <div className="w-1 h-1 rounded-full bg-red-500 shrink-0" />
                          {sign}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Lifestyle Interactions (What to Eat/Avoid) */}
        {displayResult.lifestyleWarnings && displayResult.lifestyleWarnings.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-3 px-1">
              <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-600 -rotate-3 shadow-lg shadow-indigo-500/5">
                <Activity size={18} />
              </div>
              <div>
                <h3 className="text-base font-black tracking-tight text-slate-900 dark:text-white">Lifestyle & Food Insights</h3>
                <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">Personalized dietary & supplement guidance</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* What to Eat / Beneficial */}
              <Card className="border-none shadow-[0_10px_30px_rgba(0,0,0,0.05)] bg-white/95 dark:bg-slate-900/95 rounded-2xl overflow-hidden border-t-4 border-green-500">
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-500/10 rounded-xl text-green-600">
                      <UtensilsCrossed size={16} />
                    </div>
                    <div>
                      <CardTitle className="text-sm font-black tracking-tight text-slate-900 dark:text-white">What to Eat</CardTitle>
                      <p className="text-[9px] font-bold text-slate-500">Beneficial food & habits</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-0 space-y-3">
                  {displayResult.lifestyleWarnings.filter(w => w.action === 'eat' || w.action === 'monitor').map((warning, i) => (
                    <div key={i} className="flex gap-3 p-3 rounded-xl bg-green-50/50 dark:bg-green-500/5 border border-green-100/50 dark:border-green-500/10">
                      <div className="shrink-0 mt-0.5">
                        <CheckCircle2 size={14} className="text-green-500" />
                      </div>
                      <div>
                        <p className="text-xs font-black text-slate-900 dark:text-white">{warning.warning}</p>
                        <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">{warning.impact}</p>
                      </div>
                    </div>
                  ))}
                  {displayResult.lifestyleWarnings.filter(w => w.action === 'eat' || w.action === 'monitor').length === 0 && (
                    <div className="py-6 text-center">
                      <p className="text-[10px] text-slate-400 font-bold italic">No specific dietary recommendations found.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* What to Avoid */}
              <Card className="border-none shadow-[0_10px_30px_rgba(0,0,0,0.05)] bg-white/95 dark:bg-slate-900/95 rounded-2xl overflow-hidden border-t-4 border-red-500">
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-500/10 rounded-xl text-red-600">
                      <AlertCircle size={16} />
                    </div>
                    <div>
                      <CardTitle className="text-sm font-black tracking-tight text-slate-900 dark:text-white">What to Avoid</CardTitle>
                      <p className="text-[9px] font-bold text-slate-500">Interactions to prevent</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-0 space-y-3">
                  {displayResult.lifestyleWarnings.filter(w => w.action === 'avoid').map((warning, i) => (
                    <div key={i} className="flex gap-3 p-3 rounded-xl bg-red-50/50 dark:bg-red-500/5 border border-red-100/50 dark:border-red-500/10">
                      <div className="shrink-0 mt-0.5">
                        <XCircle size={14} className="text-red-500" />
                      </div>
                      <div>
                        <p className="text-xs font-black text-slate-900 dark:text-white">{warning.warning}</p>
                        <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">{warning.impact}</p>
                      </div>
                    </div>
                  ))}
                  {displayResult.lifestyleWarnings.filter(w => w.action === 'avoid').length === 0 && (
                    <div className="py-6 text-center">
                      <p className="text-[10px] text-slate-400 font-bold italic">No specific avoidance warnings found.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </motion.div>
        )}

        {/* Bio-Timeline Visualizer */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="border-none shadow-[0_20px_50px_rgba(0,0,0,0.05)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.2)] bg-gradient-to-br from-indigo-500/5 via-white/80 to-purple-500/5 dark:from-indigo-500/10 dark:via-slate-900/80 dark:to-purple-500/10 rounded-2xl overflow-hidden border border-white/20">
            <CardHeader className="p-5 pb-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-500 rotate-6 shadow-lg shadow-indigo-500/5">
                    <Activity size={18} />
                  </div>
                  <div>
                    <CardTitle className="text-base font-black tracking-tight text-slate-900 dark:text-white">Bio-Timeline™</CardTitle>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">Metabolic activity window (24H)</p>
                  </div>
                </div>
                <Badge className="bg-indigo-500 text-white border-none font-black text-[8px] tracking-widest uppercase px-3 py-1 rounded-full shadow-lg shadow-indigo-500/20">
                  AI Model
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-5 pt-1">
              <div className="space-y-5 mt-3">
                {displayResult.medicines.map((med, idx) => (
                  <div key={med.id} className="space-y-1.5">
                    <div className="flex justify-between items-center px-1">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-slate-300">{med.name}</span>
                      <div className="flex items-center gap-1.5">
                        <div className="w-1 h-1 rounded-full bg-indigo-500" />
                        <span className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Active Window</span>
                      </div>
                    </div>
                    <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative border border-slate-200/50 dark:border-slate-700/50 shadow-inner">
                      <motion.div
                        initial={{ width: 0, x: idx * 20 + "%" }}
                        animate={{ width: "60%", x: idx * 10 + "%" }}
                        transition={{ duration: 2.5, delay: 0.8 + idx * 0.2, type: "spring", damping: 20 }}
                        className={cn(
                          "h-full rounded-full absolute shadow-lg",
                          idx === 0 ? "bg-gradient-to-r from-primary/60 to-primary" : "bg-gradient-to-r from-indigo-400 to-indigo-600"
                        )}
                      />
                      {idx === 0 && (
                        <div className="absolute left-[35%] top-0 bottom-0 w-1 bg-red-500/30 flex items-center justify-center">
                          <motion.div
                            animate={{ scale: [1, 1.3, 1], opacity: [0.6, 1, 0.6] }}
                            transition={{ duration: 1.2, repeat: Infinity }}
                            className="relative"
                          >
                            <div className="absolute inset-0 blur-md bg-red-500 rounded-full" />
                            <Zap size={10} className="text-white relative z-10" />
                          </motion.div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                
                <div className="flex justify-between pt-3 px-1 text-[9px] font-black text-slate-400 dark:text-slate-600 border-t border-slate-100 dark:border-slate-800">
                  <span>08:00 AM</span>
                  <span>12:00 PM</span>
                  <span>04:00 PM</span>
                  <span>08:00 PM</span>
                  <span>12:00 AM</span>
                </div>
              </div>
              
              <div className="mt-4 p-3 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-xl border border-indigo-100 dark:border-indigo-900/30 flex items-start gap-3">
                <div className="p-1.5 bg-white dark:bg-slate-900 rounded-lg text-indigo-500 shadow-sm"><Info size={14} /></div>
                <p className="text-[10px] font-bold leading-relaxed text-indigo-900/70 dark:text-indigo-300/70">
                  The <span className="text-red-500 font-black px-1 py-0.5 bg-red-50 dark:bg-red-950/40 rounded-md text-[9px]">Zap</span> icon marks high-risk overlaps.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Medicines Found */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="space-y-6"
        >
          <div className="flex items-center gap-4 px-6">
            <div className="p-3 bg-primary/10 rounded-2xl text-primary -rotate-3 shadow-lg shadow-primary/5">
              <Pill size={20} />
            </div>
            <div>
              <h3 className="text-lg font-black tracking-tight text-slate-900 dark:text-white">Medications Detected ({displayResult.medicines.length})</h3>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Verified from your prescription</p>
            </div>
          </div>
          
          <div className="space-y-6">
            {displayResult.medicines.map((medicine, index) => (
              <motion.div 
                key={medicine.id} 
                className="space-y-3"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + index * 0.15 }}
              >
                <div className="relative group">
                   <MedicineCard medicine={medicine} index={index} />
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="w-full text-[10px] h-11 gap-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-primary hover:bg-primary/5 font-black uppercase tracking-widest transition-all border border-transparent hover:border-primary/20"
                  onClick={() => handleAddSingleReminder(medicine)}
                >
                  <Plus size={16} />
                  Schedule reminder for {medicine.name}
                </Button>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Interactions */}
        {displayResult.interactions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-4 px-6">
              <div className="p-3 bg-red-500/10 rounded-2xl text-red-600 rotate-3 shadow-lg shadow-red-500/5">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3 className="text-lg font-black tracking-tight text-slate-900 dark:text-white">Critical Interactions ({displayResult.interactions.length})</h3>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">AI-detected pharmacological conflicts</p>
              </div>
            </div>
            
            <div className="space-y-5">
              {displayResult.interactions.map((interaction, index) => (
                <motion.div
                  key={`${interaction.drug1}-${interaction.drug2}`}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.9 + index * 0.15 }}
                >
                  <InteractionCard 
                    interaction={interaction} 
                    index={index}
                    interactionExplanations={displayResult.interactionExplanations}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Doctor Recommendation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="space-y-6"
        >
          <DoctorRatingCard 
            rating={displayResult.doctorRating} 
            onConsultClick={handleConsultDoctor}
          />
          <Button 
            variant="outline" 
            className="w-full h-12 gap-3 border-slate-200 dark:border-slate-800 rounded-2xl text-muted-foreground hover:text-primary hover:border-primary/50 font-black uppercase tracking-widest text-[10px] transition-all"
            onClick={handleSeeAllDoctors}
          >
            <Users size={16} />
            Who typically reviews such risks?
          </Button>
        </motion.div>
      </main>

      {/* Modern Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 dark:bg-slate-950/80 backdrop-blur-2xl border-t border-slate-100 dark:border-slate-800 z-[110] pb-[calc(1rem+env(safe-area-inset-bottom,0px))] md:pb-6">
        <div className="container max-w-4xl flex gap-3">
          <Button
            className="flex-1 h-14 bg-primary hover:bg-primary/90 rounded-2xl text-sm font-black shadow-2xl shadow-primary/30 transition-all active:scale-95 flex items-center justify-center gap-2"
            onClick={handleNewScan}
          >
            <RotateCcw size={20} />
            <span>New Scan</span>
          </Button>
          <Button
            variant="outline"
            className="w-14 h-14 rounded-2xl border-slate-200 dark:border-slate-800 flex items-center justify-center p-0"
            onClick={() => navigate('/')}
          >
            <Home size={20} />
          </Button>
        </div>
      </div>
      <ManualEntryModal 
        isOpen={isManualModalOpen} 
        onClose={() => setIsManualModalOpen(false)} 
      />
    </div>
  );
};

export default ResultsPage;
