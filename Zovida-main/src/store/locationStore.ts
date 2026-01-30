import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserLocation = {
  label: string;          // "Vijay Nagar, Indore"
  formatted: string;      // full formatted address from OpenCage
  lat: number;
  lng: number;
  postcode?: string;
  city?: string;
  state?: string;
  country?: string;
  source: "search" | "gps";
  updatedAt: string;
};

interface LocationState {
  currentLocation: UserLocation | null;
  recentLocations: UserLocation[];
  savedAddresses: UserLocation[]; // For future use with logged-in user
  
  setCurrentLocation: (location: UserLocation) => void;
  addRecentLocation: (location: UserLocation) => void;
  setSavedAddresses: (locations: UserLocation[]) => void;
  clearLocation: () => void;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set, get) => ({
      currentLocation: null,
      recentLocations: [],
      savedAddresses: [],

      setCurrentLocation: (location) => {
        set({ currentLocation: location });
        get().addRecentLocation(location);
      },

      addRecentLocation: (location) => {
        const recent = get().recentLocations;
        // Remove duplicates based on label or lat/lng
        const filtered = recent.filter(
          (l) => l.label !== location.label && 
                 !(Math.abs(l.lat - location.lat) < 0.0001 && Math.abs(l.lng - location.lng) < 0.0001)
        );
        // Add to top, keep max 5
        set({ recentLocations: [location, ...filtered].slice(0, 5) });
      },

      setSavedAddresses: (locations) => set({ savedAddresses: locations }),
      
      clearLocation: () => set({ currentLocation: null }),
    }),
    {
      name: 'zovida_location_store',
      partialize: (state) => ({ 
        currentLocation: state.currentLocation, 
        recentLocations: state.recentLocations 
      }),
    }
  )
);
