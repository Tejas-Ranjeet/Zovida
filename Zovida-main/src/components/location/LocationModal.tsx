import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, Navigation, Clock, Search, MapPinOff } from 'lucide-react';
import { useLocationStore, UserLocation } from '@/store/locationStore';
import { locationApi } from '@/services/locationApi';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

interface LocationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const LocationModal = ({ open, onOpenChange }: LocationModalProps) => {
  const { setCurrentLocation, recentLocations } = useLocationStore();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<UserLocation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isGpsLoading, setIsGpsLoading] = useState(false);
  const { t } = useTranslation();

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.length >= 2) {
        setIsLoading(true);
        const results = await locationApi.search(query);
        setSuggestions(results);
        setIsLoading(false);
      } else {
        setSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelectLocation = (location: UserLocation) => {
    setCurrentLocation(location);
    locationApi.saveToProfile(location); // Fire and forget
    toast.success(`${t('location.set_success')} ${location.label}`);
    onOpenChange(false);
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error(t('location.unsupported'));
      return;
    }

    setIsGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const location = await locationApi.reverseGeocode(latitude, longitude);
        
        if (location) {
          handleSelectLocation(location);
        } else {
          toast.error(t('location.fetch_error'));
        }
        setIsGpsLoading(false);
      },
      (error) => {
        console.error(error);
        toast.error(t('location.permission_denied'));
        setIsGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden gap-0">
        <DialogHeader className="p-4 pb-0">
          <DialogTitle className="text-lg font-bold">{t('location.select_title')}</DialogTitle>
        </DialogHeader>
        
        <div className="p-2">
          <Command className="rounded-xl border shadow-none">
            <CommandInput 
              placeholder={t('location.search_placeholder')}
              value={query}
              onValueChange={setQuery}
              className="h-12"
            />
            <CommandList className="max-h-[400px]">
              {/* Use Current Location Section */}
              <div className="p-2">
                <Button 
                  variant="outline" 
                  className={cn(
                    "w-full justify-start gap-3 h-14 text-primary border-primary/20 hover:bg-primary/5 hover:text-primary font-bold",
                    isGpsLoading && "opacity-70 pointer-events-none"
                  )}
                  onClick={handleUseCurrentLocation}
                >
                  {isGpsLoading ? (
                    <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                  ) : (
                    <Navigation size={20} className="fill-current" />
                  )}
                  <div className="flex flex-col items-start">
                    <span>{t('location.use_current')}</span>
                    <span className="text-xs font-normal text-muted-foreground">{t('location.using_gps')}</span>
                  </div>
                </Button>
              </div>

              {isLoading ? (
                <div className="p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <div className="space-y-1 flex-1">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <div className="space-y-1 flex-1">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {suggestions.length > 0 && (
                    <CommandGroup heading={t('location.search_results')}>
                      {suggestions.map((loc, idx) => (
                        <CommandItem 
                          key={`${loc.lat}-${loc.lng}-${idx}`}
                          value={loc.label + idx} // Unique value for command
                          onSelect={() => handleSelectLocation(loc)}
                          className="flex items-start gap-3 py-3 cursor-pointer aria-selected:bg-slate-100 dark:aria-selected:bg-slate-800"
                        >
                          <div className="mt-1 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-500">
                            <MapPin size={16} />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-sm text-slate-900 dark:text-slate-100">{loc.label}</span>
                            <span className="text-xs text-muted-foreground line-clamp-1">{loc.formatted}</span>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  )}

                  {suggestions.length === 0 && query.length >= 2 && (
                    <CommandEmpty className="py-6 text-center text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <MapPinOff size={32} className="opacity-20" />
                        <p>{t('location.no_results')}</p>
                      </div>
                    </CommandEmpty>
                  )}

                  {/* Recent Locations */}
                  {suggestions.length === 0 && recentLocations.length > 0 && (
                    <CommandGroup heading={t('location.recent')}>
                      {recentLocations.map((loc, idx) => (
                        <CommandItem 
                          key={`recent-${idx}`}
                          value={`recent-${loc.label}`}
                          onSelect={() => handleSelectLocation(loc)}
                          className="flex items-start gap-3 py-3 cursor-pointer aria-selected:bg-slate-100 dark:aria-selected:bg-slate-800"
                        >
                          <div className="mt-1 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-500">
                            <Clock size={16} />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-sm text-slate-900 dark:text-slate-100">{loc.label}</span>
                            <span className="text-xs text-muted-foreground line-clamp-1">{loc.formatted}</span>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  )}
                </>
              )}
            </CommandList>
          </Command>
        </div>
      </DialogContent>
    </Dialog>
  );
};
