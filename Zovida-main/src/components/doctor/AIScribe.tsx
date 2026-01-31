import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mic, MicOff, Sparkles, Loader2, FileText } from 'lucide-react';
import { toast } from 'sonner';

import { endpoints } from '@/lib/api';

// Define SpeechRecognition types as they are not in standard TS lib
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: any) => void;
}

declare global {
  interface Window {
    SpeechRecognition: { new (): SpeechRecognition };
    webkitSpeechRecognition: { new (): SpeechRecognition };
  }
}

export const AIScribe = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let finalTranscript = '';
        for (let i = event.results.length - 1; i < event.results.length; ++i) {
           if (event.results[i].isFinal) {
             finalTranscript += event.results[i][0].transcript + ' ';
           } else {
             finalTranscript += event.results[i][0].transcript;
           }
        }
        // Simple append strategy for demo (in prod need more complex diffing)
        // Actually, just taking the latest result is tricky with interim.
        // Let's just accumulate full transcript from the event
        
        const currentTranscript = Array.from(event.results)
          .map(result => result[0].transcript)
          .join('');
        
        setTranscript(currentTranscript);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        if (event.error === 'not-allowed') {
            toast.error("Microphone access denied");
            setIsListening(false);
        }
      };

      recognitionRef.current = recognition;
    } else {
      toast.error("Speech Recognition not supported in this browser");
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      toast.info("Listening stopped");
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
      toast.info("Listening for consultation...");
    }
  };

  const analyzeNotes = async () => {
    if (!transcript) {
        toast.warning("No transcript to analyze");
        return;
    }
    
    setIsAnalyzing(true);
    try {
        const res = await fetch(endpoints.doctor.scribeAnalyze, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: transcript })
        });
        
        if (res.ok) {
            const data = await res.json();
            // Handle raw string or JSON object
            let parsed = data.analysis;
            try {
                if (typeof parsed === 'string') {
                     // Attempt to find JSON block if wrapped in markdown
                     const jsonMatch = parsed.match(/\{[\s\S]*\}/);
                     if (jsonMatch) {
                         parsed = JSON.parse(jsonMatch[0]);
                     } else {
                         parsed = JSON.parse(parsed);
                     }
                }
            } catch (e) {
                // If parsing fails, just keep as string text
                console.log("Could not parse JSON, keeping as text");
            }
            setAnalysis(parsed);
            toast.success("Analysis complete");
        } else {
            toast.error("Analysis failed");
        }
    } catch (e) {
        console.error(e);
        toast.error("Error connecting to scribe service");
    } finally {
        setIsAnalyzing(false);
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
           <Sparkles className="h-4 w-4 text-purple-500" />
           AI Medical Scribe
        </CardTitle>
        <div className="flex items-center gap-2">
            {isListening && <span className="flex h-3 w-3 rounded-full bg-red-500 animate-pulse" />}
            <Button 
                variant={isListening ? "destructive" : "secondary"} 
                size="sm"
                onClick={toggleListening}
            >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden">
         <div className="flex-1 bg-slate-50 dark:bg-slate-900 rounded-md p-3 text-sm overflow-y-auto whitespace-pre-wrap border border-slate-100 dark:border-slate-800">
            {transcript || <span className="text-muted-foreground italic">Start listening to transcribe consultation...</span>}
         </div>
         
         {analysis && (
             <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-md text-sm border border-purple-100 dark:border-purple-800/50">
                 <h4 className="font-semibold text-purple-800 dark:text-purple-300 mb-2 flex items-center gap-2">
                     <FileText className="h-3 w-3" /> SOAP Notes
                 </h4>
                 {typeof analysis === 'string' ? (
                     <p>{analysis}</p>
                 ) : (
                     <div className="space-y-2">
                         <div><span className="font-bold">S:</span> {analysis.subjective || analysis.Subjective}</div>
                         <div><span className="font-bold">O:</span> {analysis.objective || analysis.Objective}</div>
                         <div><span className="font-bold">A:</span> {analysis.assessment || analysis.Assessment}</div>
                         <div><span className="font-bold">P:</span> {analysis.plan || analysis.Plan}</div>
                     </div>
                 )}
             </div>
         )}

         <Button 
            className="w-full bg-purple-600 hover:bg-purple-700 text-white" 
            disabled={!transcript || isAnalyzing}
            onClick={analyzeNotes}
         >
            {isAnalyzing ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                </>
            ) : (
                <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate SOAP Notes
                </>
            )}
         </Button>
      </CardContent>
    </Card>
  );
};
