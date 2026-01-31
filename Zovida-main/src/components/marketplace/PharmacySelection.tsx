import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Store, MapPin, CheckCircle, AlertCircle } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { toast } from 'sonner';

import { endpoints } from '@/lib/api';

interface Pharmacy {
  id: number;
  name: string;
  address: string;
  phone: string;
  verification_status: string;
  stock_match_score: number;
  distance_km: number;
}

export const PharmacySelection = () => {
  const { pharmacyId, setPharmacyId } = useCartStore();
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPharmacies = async () => {
      try {
        // Fetch nearby pharmacies with stock info
        const res = await fetch(endpoints.marketplace.pharmacies(5));
        const data = await res.json();
        setPharmacies(data);
        
        // Auto-select best match if none selected
        if (!pharmacyId && data.length > 0) {
          // Sort by stock match (desc) then distance (asc)
          const sorted = [...data].sort((a, b) => {
             if (b.stock_match_score !== a.stock_match_score) return b.stock_match_score - a.stock_match_score;
             return a.distance_km - b.distance_km;
          });
          setPharmacyId(sorted[0].id);
        }
      } catch (error) {
        toast.error("Failed to load pharmacies");
      } finally {
        setLoading(false);
      }
    };
    
    fetchPharmacies();
  }, []);

  if (loading) return <div>Loading pharmacies...</div>;

  if (pharmacies.length === 0) {
    return <div className="text-red-500">No approved pharmacies found nearby.</div>;
  }

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-lg">Select Pharmacy</h3>
      <RadioGroup 
        value={pharmacyId?.toString()} 
        onValueChange={(val) => setPharmacyId(parseInt(val))}
        className="grid grid-cols-1 gap-4"
      >
        {pharmacies.map((pharmacy) => (
          <div key={pharmacy.id}>
            <Label
              htmlFor={`pharmacy-${pharmacy.id}`}
              className={`flex flex-col border rounded-lg p-4 cursor-pointer hover:bg-slate-50 transition-colors ${pharmacyId === pharmacy.id ? 'border-blue-600 bg-blue-50/50' : 'border-slate-200'}`}
            >
              <div className="flex items-start gap-4">
                <RadioGroupItem value={pharmacy.id.toString()} id={`pharmacy-${pharmacy.id}`} className="mt-1" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-base flex items-center gap-2">
                      <Store className="h-4 w-4" />
                      {pharmacy.name}
                    </span>
                    <Badge variant={pharmacy.stock_match_score === 100 ? "default" : "secondary"} className={pharmacy.stock_match_score === 100 ? "bg-green-600 hover:bg-green-700" : ""}>
                      {pharmacy.stock_match_score}% Stock Match
                    </Badge>
                  </div>
                  
                  <div className="text-sm text-slate-500 mt-1 flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3 w-3" />
                      <span>{pharmacy.address} ({pharmacy.distance_km} km)</span>
                    </div>
                    {pharmacy.stock_match_score < 100 && (
                      <div className="flex items-center gap-2 text-amber-600">
                        <AlertCircle className="h-3 w-3" />
                        <span>Some items may be out of stock</span>
                      </div>
                    )}
                    {pharmacy.stock_match_score === 100 && (
                      <div className="flex items-center gap-2 text-green-600">
                        <CheckCircle className="h-3 w-3" />
                        <span>All items in stock</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
};
