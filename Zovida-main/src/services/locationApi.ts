import { endpoints } from '@/lib/api';
import { UserLocation } from '@/store/locationStore';

export const locationApi = {
  search: async (query: string): Promise<UserLocation[]> => {
    if (!query || query.length < 2) return [];
    
    try {
      const response = await fetch(endpoints.location.search(query));
      if (!response.ok) throw new Error('Search failed');
      return await response.json();
    } catch (error) {
      console.error('Location search error:', error);
      return [];
    }
  },

  reverseGeocode: async (lat: number, lng: number): Promise<UserLocation | null> => {
    try {
      const response = await fetch(endpoints.location.reverse(lat, lng));
      if (!response.ok) throw new Error('Reverse geocode failed');
      return await response.json();
    } catch (error) {
      console.error('Reverse geocode error:', error);
      return null;
    }
  },

  saveToProfile: async (location: UserLocation) => {
    try {
      const token = localStorage.getItem('zovida_token');
      if (!token) return; // Skip if not logged in

      await fetch(endpoints.location.save, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(location)
      });
    } catch (error) {
      console.error('Save location error:', error);
    }
  }
};
