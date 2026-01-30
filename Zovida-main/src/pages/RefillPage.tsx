import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { endpoints } from '@/lib/api';
import { ArrowLeft, ShoppingBag, Loader2 } from 'lucide-react';

interface Medicine {
  name: string;
  components?: string[];
}

interface PassportData {
  id: string;
  medicines: Medicine[];
}

const RefillPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [passport, setPassport] = useState<PassportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMeds, setSelectedMeds] = useState<string[]>([]);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!id) return;
    
    // Fetch passport data to get medicines list
    fetch(endpoints.passport.get(id))
      .then(res => {
        if (!res.ok) throw new Error("Failed to load passport");
        return res.json();
      })
      .then((data: any) => {
        // Normalize data structure depending on if it's raw passport or merged list
        const meds = data.medicines || []; 
        setPassport({ id, medicines: meds });
        // Select all by default
        setSelectedMeds(meds.map((m: any) => m.name));
      })
      .catch(err => {
        toast.error("Could not load prescription details");
        navigate('/passport/' + id);
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const toggleMed = (name: string) => {
    setSelectedMeds(prev => 
      prev.includes(name) 
        ? prev.filter(m => m !== name)
        : [...prev, name]
    );
  };

  const handleAddToCart = async () => {
    if (selectedMeds.length === 0) {
      toast.error("Please select at least one medication");
      return;
    }

    setProcessing(true);
    try {
      const userId = localStorage.getItem('zovida_user_id') || '1';
      const res = await fetch(endpoints.refill.fromPassport(id!), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: parseInt(userId),
          selected_meds: selectedMeds
        })
      });

      if (!res.ok) throw new Error("Failed to add to cart");
      
      const data = await res.json();
      toast.success(data.message);
      
      if (data.missing_meds && data.missing_meds.length > 0) {
        toast.warning(`Some meds were not found in stock: ${data.missing_meds.join(", ")}`);
      }

      navigate('/cart');
    } catch (error) {
      toast.error("Failed to add medications to cart");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  if (!passport) return <div>Error loading data</div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-4">
      <div className="max-w-xl mx-auto space-y-6">
        <Button variant="ghost" onClick={() => navigate(-1)} className="pl-0 hover:bg-transparent">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>

        <div>
          <h1 className="text-2xl font-bold">Select Medications to Refill</h1>
          <p className="text-muted-foreground">Choose which medicines from your Safety Passport you want to order.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Medications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {passport.medicines.map((med, idx) => (
              <div key={idx} className="flex items-start space-x-3 p-3 rounded-lg border bg-card">
                <Checkbox 
                  id={`med-${idx}`} 
                  checked={selectedMeds.includes(med.name)}
                  onCheckedChange={() => toggleMed(med.name)}
                />
                <div className="grid gap-1.5 leading-none">
                  <label
                    htmlFor={`med-${idx}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {med.name}
                  </label>
                  {med.components && (
                    <p className="text-xs text-muted-foreground">
                      {med.components.join(", ")}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
          <CardFooter>
            <Button className="w-full" size="lg" onClick={handleAddToCart} disabled={processing}>
              {processing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShoppingBag className="mr-2 h-4 w-4" />}
              Add {selectedMeds.length} to Cart
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default RefillPage;
