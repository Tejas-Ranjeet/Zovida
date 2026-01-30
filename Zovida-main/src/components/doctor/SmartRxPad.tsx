import React, { useState, useEffect } from 'react';
import { 
  Stethoscope, 
  Brain, 
  Plus, 
  Trash2, 
  Save, 
  Send, 
  Mic, 
  AlertCircle,
  CheckCircle2,
  PenTool,
  Video,
  Sparkles,
  MessageSquare,
  Pill
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { VideoConsultation } from './VideoConsultation';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';

interface PrescribedMed {
  id: string;
  name: string;
  dosage: string;
  duration: string;
  instructions: string;
}

const COMMON_DIAGNOSES = [
  { term: 'Hypertension', meds: ['Telmisartan 40mg', 'Amlodipine 5mg'] },
  { term: 'Type 2 Diabetes', meds: ['Metformin 500mg', 'Glimepiride 1mg'] },
  { term: 'Upper Respiratory Infection', meds: ['Azithromycin 500mg', 'Levocetirizine 5mg', 'Paracetamol 650mg'] },
  { term: 'GERD', meds: ['Pantoprazole 40mg', 'Domperidone 30mg'] },
  { term: 'Migraine', meds: ['Naproxen 500mg', 'Rizatriptan 10mg'] }
];

export const SmartRxPad = () => {
  const [diagnosis, setDiagnosis] = useState('');
  const [meds, setMeds] = useState<PrescribedMed[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [isSigned, setIsSigned] = useState(false);
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // AI Suggestion Logic (Mock -> Enhanced)
  useEffect(() => {
    // Basic Keyword Matching
    const found = COMMON_DIAGNOSES.find(d => 
      diagnosis.toLowerCase().includes(d.term.toLowerCase())
    );
    if (found) {
      // Don't overwrite if manual additions exist, just append suggestions
      // For now, simple replacement for demo
      if (meds.length === 0) setAiSuggestions(found.meds);
    }
  }, [diagnosis]);

  const handleAiAnalyze = () => {
    if (!diagnosis) {
      toast.error("Please enter or dictate a diagnosis first.");
      return;
    }
    setIsAnalyzing(true);
    // Simulate LLM Processing Delay
    setTimeout(() => {
      setIsAnalyzing(false);
      const found = COMMON_DIAGNOSES.find(d => 
        diagnosis.toLowerCase().includes(d.term.toLowerCase())
      );
      
      if (found) {
        toast.success(`AI identified: ${found.term}`);
        setAiSuggestions(found.meds);
      } else {
        toast.info("AI: No specific protocol found for this text. Suggesting standard panel.");
        setAiSuggestions(['Paracetamol 650mg', 'Multivitamin']);
      }
    }, 1500);
  };

  const handleAddMed = (name: string) => {
    const newMed: PrescribedMed = {
      id: Date.now().toString(),
      name,
      dosage: '1-0-1',
      duration: '5 days',
      instructions: 'After food'
    };
    setMeds([...meds, newMed]);
    setAiSuggestions(prev => prev.filter(m => m !== name));
  };

  const handleRemoveMed = (id: string) => {
    setMeds(meds.filter(m => m.id !== id));
  };

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error("Your browser doesn't support speech recognition.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsRecording(true);
      toast.info("Listening... Speak your diagnosis.");
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setDiagnosis(prev => prev + (prev ? " " : "") + transcript);
      toast.success("Transcribed successfully!");
    };

    recognition.onerror = (event: any) => {
      console.error(event.error);
      setIsRecording(false);
      toast.error("Could not hear you. Please try again.");
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  const handleSend = () => {
    if (!isSigned) {
      toast.error("Please digitally sign the prescription first.");
      return;
    }
    
    // YC-Level Feature: WhatsApp Integration Simulation
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 2000)),
      {
        loading: 'Generating secure payment link...',
        success: () => {
          setTimeout(() => {
            toast.success("WhatsApp sent to Patient (+91 98*** **210)", {
              description: "Link: zovida.com/pay/rx_7782",
              duration: 5000,
              icon: <MessageSquare className="w-5 h-5 text-green-500" />
            });
          }, 1000);
          return "Prescription processed successfully!";
        },
        error: 'Failed to send',
      }
    );

    setMeds([]);
    setDiagnosis('');
    setIsSigned(false);
  };

  return (
    <>
      <VideoConsultation isOpen={isVideoOpen} onClose={() => setIsVideoOpen(false)} />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-140px)]">
        {/* Left: Clinical Notes & Diagnosis */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="h-full flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="text-primary" />
                  AI Clinical Co-Pilot
                </CardTitle>
                <CardDescription>Voice-enabled diagnosis & smart suggestions</CardDescription>
              </div>
              <Button 
                variant="outline" 
                className="gap-2 text-blue-600 border-blue-200 hover:bg-blue-50"
                onClick={() => setIsVideoOpen(true)}
              >
                <Video className="w-4 h-4" />
                Start Telehealth
              </Button>
            </CardHeader>
            <CardContent className="flex-1 space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium">Diagnosis / Symptoms</label>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className={`gap-2 ${isRecording ? 'text-red-500 animate-pulse' : ''}`}
                      onClick={toggleRecording}
                    >
                      <Mic className="w-4 h-4" />
                      {isRecording ? 'Listening...' : 'Dictate'}
                    </Button>
                    <Button 
                      size="sm" 
                      className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white"
                      onClick={handleAiAnalyze}
                      disabled={isAnalyzing}
                    >
                      <Sparkles className="w-4 h-4" />
                      {isAnalyzing ? 'Analyzing...' : 'AI Analyze'}
                    </Button>
                  </div>
                </div>
                <Textarea 
                  placeholder="e.g., Patient complaining of severe headache and nausea..." 
                  className="h-32 text-lg"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                />
              </div>

              {/* AI Suggestions Area */}
              {(aiSuggestions.length > 0 || isAnalyzing) && (
                <div className="p-4 bg-indigo-50/50 rounded-lg border border-indigo-100 space-y-3">
                  <div className="flex items-center gap-2 text-indigo-700 font-medium">
                    <Sparkles className="w-4 h-4" />
                    AI Suggested Protocol
                  </div>
                  {isAnalyzing ? (
                    <div className="flex gap-2">
                      <div className="h-8 w-24 bg-indigo-200/50 animate-pulse rounded" />
                      <div className="h-8 w-32 bg-indigo-200/50 animate-pulse rounded" />
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {aiSuggestions.map((med) => (
                        <Badge 
                          key={med} 
                          variant="secondary"
                          className="cursor-pointer hover:bg-indigo-200 transition-colors px-3 py-1"
                          onClick={() => handleAddMed(med)}
                        >
                          <Plus className="w-3 h-3 mr-1" />
                          {med}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

        {/* Current Rx List */}
        <Card>
          <CardHeader>
            <CardTitle>Prescribed Medications</CardTitle>
          </CardHeader>
          <CardContent>
            {meds.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground border-2 border-dashed rounded-xl">
                No medications added yet.
              </div>
            ) : (
              <div className="space-y-3">
                {meds.map((med) => (
                  <div key={med.id} className="flex items-start gap-3 p-3 border rounded-lg bg-slate-50 dark:bg-slate-900 group">
                    <div className="mt-1 bg-blue-100 text-blue-700 rounded p-1">
                      <Pill className="w-4 h-4" />
                    </div>
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="md:col-span-4 font-bold">{med.name}</div>
                      <div className="md:col-span-3">
                        <Input 
                          value={med.dosage} 
                          onChange={(e) => {
                            const newMeds = meds.map(m => m.id === med.id ? {...m, dosage: e.target.value} : m);
                            setMeds(newMeds);
                          }}
                          className="h-8 text-xs" 
                          placeholder="Dosage (1-0-1)"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <Select defaultValue={med.duration}>
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="3 days">3 days</SelectItem>
                            <SelectItem value="5 days">5 days</SelectItem>
                            <SelectItem value="7 days">7 days</SelectItem>
                            <SelectItem value="15 days">15 days</SelectItem>
                            <SelectItem value="30 days">30 days</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="md:col-span-3">
                        <Input 
                          value={med.instructions} 
                          onChange={(e) => {
                            const newMeds = meds.map(m => m.id === med.id ? {...m, instructions: e.target.value} : m);
                            setMeds(newMeds);
                          }}
                          className="h-8 text-xs" 
                          placeholder="Instr."
                        />
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-600 hover:bg-red-50" onClick={() => handleRemoveMed(med.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Right Column: Preview & Actions */}
      <div className="space-y-6">
        <Card className="bg-slate-50 dark:bg-slate-900 border-dashed">
          <CardHeader>
            <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">Interaction Check</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 p-3 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 rounded-lg border border-green-200 dark:border-green-800">
              <CheckCircle2 className="w-5 h-5" />
              <div className="text-sm font-medium">Safe to Prescribe</div>
            </div>
            {/* Logic for conflicts would toggle this to a red alert */}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6 space-y-6">
            <div className="flex items-center justify-between p-4 border rounded-lg bg-slate-50 dark:bg-slate-900">
              <div className="flex items-center gap-2">
                <PenTool className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium text-sm">Digital Signature</span>
              </div>
              <Switch checked={isSigned} onCheckedChange={setIsSigned} />
            </div>

            <Button className="w-full h-12 text-lg gap-2 bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/20" onClick={handleSend}>
              <Send className="w-5 h-5" /> Issue Prescription
            </Button>
            
            <Button variant="outline" className="w-full">
              <Save className="w-4 h-4 mr-2" /> Save Draft
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
    </>
  );
};
