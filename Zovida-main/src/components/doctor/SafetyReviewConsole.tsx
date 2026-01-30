import React, { useState, useEffect } from 'react';
import { 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  FileText, 
  ArrowRight,
  Activity,
  ShieldAlert
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { API_URL } from '@/lib/config';

interface RiskReview {
  id: string;
  patient: string;
  age: number;
  medications: string[];
  interaction: string;
  clinical_context: string;
  severity: 'high' | 'critical' | 'medium';
  time: string;
}

export const SafetyReviewConsole = () => {
  const [reviews, setReviews] = useState<RiskReview[]>([]);
  const [selectedReview, setSelectedReview] = useState<RiskReview | null>(null);
  const [justification, setJustification] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const doctorId = localStorage.getItem('zovida_user_id') || '1';
      const res = await fetch(`${API_URL}/doctor/risk-reviews/${doctorId}`);
      if (res.ok) {
        const data = await res.json();
        setReviews(data);
        if (data.length > 0 && !selectedReview) {
          setSelectedReview(data[0]);
        }
      }
    } catch (error) {
      console.error("Failed to fetch reviews", error);
      toast.error("Could not load safety reviews");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!selectedReview) return;
    
    if (!justification && selectedReview.severity === 'critical') {
      toast.error("Clinical justification is required for critical overrides.");
      return;
    }

    setIsProcessing(true);
    try {
      const res = await fetch(`${API_URL}/doctor/risk-reviews/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          review_id: selectedReview.id,
          decision: 'approve_with_risk',
          justification: justification
        })
      });

      if (res.ok) {
        toast.success("Interaction overridden. Sent to Pharmacist for final verification.", {
          description: "Your clinical note has been attached."
        });
        
        // Remove from local state
        const updatedReviews = reviews.filter(r => r.id !== selectedReview.id);
        setReviews(updatedReviews);
        setSelectedReview(updatedReviews.length > 0 ? updatedReviews[0] : null);
        setJustification('');
      } else {
        toast.error("Failed to submit decision");
      }
    } catch (error) {
      toast.error("Network error");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSwitch = () => {
    toast.info("Redirecting to Smart Rx Pad for medication adjustment...");
    // Logic to switch tab would be handled by parent or context
  };

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground">Loading safety reviews...</div>;
  }

  if (!selectedReview || reviews.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[600px] text-muted-foreground">
        <CheckCircle className="w-16 h-16 mb-4 text-green-500" />
        <h3 className="text-xl font-medium">All Clear</h3>
        <p>No high-risk interactions requiring review.</p>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-200px)] gap-6">
      {/* Review Queue */}
      <Card className="w-1/3 flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-600" />
            Safety Reviews
            <Badge variant="destructive" className="ml-auto">{reviews.length}</Badge>
          </CardTitle>
          <CardDescription>High-risk interactions requiring clinical judgment</CardDescription>
        </CardHeader>
        <ScrollArea className="flex-1">
          <div className="p-4 pt-0 space-y-3">
            {reviews.map((review) => (
              <div 
                key={review.id}
                onClick={() => setSelectedReview(review)}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${selectedReview.id === review.id ? 'bg-red-50 border-red-200 dark:bg-red-900/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-bold text-sm">{review.patient}</span>
                  <span className="text-xs text-muted-foreground">{review.time}</span>
                </div>
                <div className="flex items-center gap-1 text-xs text-red-600 font-medium">
                  <AlertTriangle size={12} />
                  {review.interaction}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </Card>

      {/* Decision Console */}
      <Card className="flex-1 flex flex-col">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-xl">{selectedReview.patient}</CardTitle>
              <CardDescription className="flex items-center gap-2 mt-1">
                Patient ID: {selectedReview.id} • Age: {selectedReview.age}
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-red-600 border-red-200 bg-red-50">
              {selectedReview.severity.toUpperCase()} PRIORITY
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 space-y-6">
          {/* Interaction Warning */}
          <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/50 rounded-lg p-4">
            <h3 className="font-semibold text-red-700 dark:text-red-400 flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4" />
              Interaction Detected
            </h3>
            <p className="text-sm text-red-800 dark:text-red-300 mb-3">
              {selectedReview.interaction}
            </p>
            <div className="flex gap-2">
              {selectedReview.medications.map(med => (
                <Badge key={med} variant="secondary" className="bg-white dark:bg-slate-800">{med}</Badge>
              ))}
            </div>
          </div>

          {/* Clinical Context */}
          <div className="space-y-2">
            <h4 className="font-medium text-sm text-muted-foreground">Clinical Context</h4>
            <p className="text-sm">{selectedReview.clinical_context}</p>
          </div>

          {/* Action Area */}
          <div className="space-y-4 pt-4 border-t">
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                Clinical Justification for Override
                <span className="text-xs text-red-500">*Required</span>
              </label>
              <Textarea 
                placeholder="E.g., Patient has mechanical heart valve; INR monitoring scheduled..."
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                className="min-h-[100px]"
              />
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex justify-between gap-4 border-t bg-slate-50 dark:bg-slate-900/50 p-6">
          <Button 
            variant="outline" 
            className="flex-1 border-red-200 text-red-700 hover:bg-red-50"
            onClick={handleSwitch}
          >
            <XCircle className="w-4 h-4 mr-2" />
            Reject & Switch Medication
          </Button>
          <Button 
            className="flex-1 bg-green-600 hover:bg-green-700"
            onClick={handleApprove}
            disabled={isProcessing}
          >
            {isProcessing ? 'Processing...' : (
              <>
                <CheckCircle className="w-4 h-4 mr-2" />
                Approve & Sign Note
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};
