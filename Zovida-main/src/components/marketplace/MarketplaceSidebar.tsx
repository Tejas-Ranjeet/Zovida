import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTranslation } from 'react-i18next';

import { MarketplaceFilterState } from "@/types/marketplace";

interface MarketplaceSidebarProps {
  filters: MarketplaceFilterState;
  setFilters: React.Dispatch<React.SetStateAction<MarketplaceFilterState>>;
}

const DOSAGE_FORMS = ["Tablet", "Syrup", "Capsule", "Ointment", "Injection", "Drops"];
const BRANDS = ["Zovida Labs", "Cipla", "Sun Pharma", "Dr. Reddy's", "Pfizer", "GSK", "Himalaya", "Abbott"];
const AVAILABILITY = ["Deliverable Now", "In Stock"];

const MarketplaceSidebar = ({ filters, setFilters }: MarketplaceSidebarProps) => {
  const { t } = useTranslation();
  
  const handleDosageChange = (form: string, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      dosageForms: checked 
        ? [...prev.dosageForms, form]
        : prev.dosageForms.filter(f => f !== form)
    }));
  };

  const handleBrandChange = (brand: string, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      brands: checked 
        ? [...prev.brands, brand]
        : prev.brands.filter(b => b !== brand)
    }));
  };

  const handleAvailabilityChange = (option: string, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      availability: checked 
        ? [...prev.availability, option]
        : prev.availability.filter(a => a !== option)
    }));
  };

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-8 sticky top-24 shadow-sm">
      
      {/* Sort By */}
      <div className="space-y-4">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider">{t('marketplace.sort_by')}</h3>
        <RadioGroup 
          value={filters.sortBy} 
          onValueChange={(val) => setFilters(prev => ({ ...prev, sortBy: val as any }))}
          className="space-y-2"
        >
          {[
            { id: "popular", label: t('sort.popular') },
            { id: "price_asc", label: t('sort.price_asc') },
            { id: "price_desc", label: t('sort.price_desc') },
            { id: "newest", label: t('sort.newest') }
          ].map((option) => (
            <div key={option.id} className="flex items-center space-x-2">
              <RadioGroupItem value={option.id} id={`sort-${option.id}`} />
              <Label htmlFor={`sort-${option.id}`} className="text-slate-600 dark:text-slate-400 font-medium cursor-pointer">{option.label}</Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      <Separator />

      {/* Rx Required */}
      <div className="flex items-center justify-between">
        <Label htmlFor="rx-required" className="font-bold text-sm text-slate-900 dark:text-white cursor-pointer">{t('marketplace.rx_required')}</Label>
        <Switch 
          id="rx-required" 
          checked={filters.rxRequired}
          onCheckedChange={(checked) => setFilters(prev => ({ ...prev, rxRequired: checked }))}
        />
      </div>

      <Separator />

      {/* Price Range */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider">{t('marketplace.price_range')}</h3>
          <span className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">₹{filters.priceRange[0]} - ₹{filters.priceRange[1]}</span>
        </div>
        <Slider
          defaultValue={[0, 5000]}
          max={5000}
          step={100}
          value={filters.priceRange}
          onValueChange={(val) => setFilters(prev => ({ ...prev, priceRange: val as [number, number] }))}
          className="py-2"
        />
      </div>

      <Separator />

      {/* Availability */}
      <div className="space-y-3">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider">{t('marketplace.availability')}</h3>
        <div className="space-y-2">
          {AVAILABILITY.map(option => (
            <div key={option} className="flex items-center space-x-2">
              <Checkbox 
                id={`avail-${option}`} 
                checked={filters.availability.includes(option)}
                onCheckedChange={(checked) => handleAvailabilityChange(option, checked as boolean)}
              />
              <Label htmlFor={`avail-${option}`} className="text-slate-600 dark:text-slate-400 font-medium cursor-pointer">{option}</Label>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      {/* Dosage Form */}
      <div className="space-y-3">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider">{t('marketplace.dosage_form')}</h3>
        <ScrollArea className="h-32 pr-4">
          <div className="space-y-2">
            {DOSAGE_FORMS.map(form => (
              <div key={form} className="flex items-center space-x-2">
                <Checkbox 
                  id={`dosage-${form}`} 
                  checked={filters.dosageForms.includes(form)}
                  onCheckedChange={(checked) => handleDosageChange(form, checked as boolean)}
                />
                <Label htmlFor={`dosage-${form}`} className="text-slate-600 dark:text-slate-400 font-medium cursor-pointer">{form}</Label>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      <Separator />

      {/* Brands */}
      <div className="space-y-3">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider">{t('marketplace.brands')}</h3>
        <ScrollArea className="h-32 pr-4">
          <div className="space-y-2">
            {BRANDS.map(brand => (
              <div key={brand} className="flex items-center space-x-2">
                <Checkbox 
                  id={`brand-${brand}`} 
                  checked={filters.brands.includes(brand)}
                  onCheckedChange={(checked) => handleBrandChange(brand, checked as boolean)}
                />
                <Label htmlFor={`brand-${brand}`} className="text-slate-600 dark:text-slate-400 font-medium cursor-pointer">{brand}</Label>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      <Button 
        variant="outline" 
        className="w-full"
        onClick={() => setFilters(prev => ({
          ...prev,
          priceRange: [0, 5000],
          rxRequired: false,
          dosageForms: [],
          brands: [],
          sortBy: 'popular',
          availability: []
        }))}
      >
        {t('marketplace.clear_btn')}
      </Button>
    </div>
  );
};

export default MarketplaceSidebar;
