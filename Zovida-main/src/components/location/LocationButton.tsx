import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { MapPin, ChevronDown } from 'lucide-react';
import { useLocationStore } from '@/store/locationStore';
import { LocationModal } from './LocationModal';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

interface LocationButtonProps {
  className?: string;
}

export const LocationButton = ({ className }: LocationButtonProps) => {
  const [open, setOpen] = useState(false);
  const { currentLocation } = useLocationStore();
  const { t } = useTranslation();

  const label = currentLocation?.label || t('location.select_btn');
  const subLabel = currentLocation?.city ? `${currentLocation.city}, ${currentLocation.state}` : t('location.delivery_area');

  return (
    <>
      <Button 
        variant="ghost" 
        className={cn(
          "flex flex-col items-start h-auto py-1 px-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg group transition-all",
          className
        )}
        onClick={() => setOpen(true)}
      >
        <div className="flex items-center gap-1.5 text-xs font-bold text-primary uppercase tracking-wider mb-0.5">
          <MapPin size={12} className="fill-primary" />
          <span>{t('location.deliver_to')}</span>
          <ChevronDown size={12} className="text-muted-foreground group-hover:text-primary transition-colors" />
        </div>
        <span className="text-sm font-black text-slate-900 dark:text-white max-w-[140px] md:max-w-[200px] truncate leading-tight">
          {currentLocation ? currentLocation.label : t('location.select_btn')}
        </span>
      </Button>

      <LocationModal open={open} onOpenChange={setOpen} />
    </>
  );
};
