import httpx
import os
from typing import Optional, Dict, List, Any
import time
from datetime import datetime

# Simple in-memory cache
# Key: Query string or Lat/Lng string
# Value: (Data, Timestamp)
# _CACHE: Dict[str, tuple[Any, float]] = {}
_CACHE = {}
CACHE_TTL = 600  # 10 minutes

class OpenCageService:
    BASE_URL = "https://api.opencagedata.com/geocode/v1/json"

    def __init__(self):
        self.api_key = os.getenv("OPENCAGE_API_KEY")
        if not self.api_key:
            print("❌ WARNING: OPENCAGE_API_KEY is not set")

    async def _get_cached_response(self, key: str) -> Optional[Any]:
        if key in _CACHE:
            data, timestamp = _CACHE[key]
            if time.time() - timestamp < CACHE_TTL:
                return data
            else:
                del _CACHE[key]
        return None

    def _cache_response(self, key: str, data: Any):
        _CACHE[key] = (data, time.time())

    def _format_result(self, result: Dict[str, Any], source: str = "search") -> Dict[str, Any]:
        """Normalize OpenCage result to UserLocation format"""
        components = result.get("components", {})
        
        # Determine primary label (locality/city)
        locality = (
            components.get("suburb") or 
            components.get("neighbourhood") or 
            components.get("village") or 
            components.get("town") or 
            components.get("city_district") or 
            components.get("city")
        )
        
        # Determine secondary label (state/country)
        state = components.get("state")
        city = components.get("city") or components.get("town") or components.get("county")
        
        label = result.get("formatted", "").split(",")[0]
        if locality:
            label = locality
            if city and city != locality:
                label += f", {city}"
        elif city:
            label = city
            if state:
                label += f", {state}"
        
        return {
            "label": label,
            "formatted": result.get("formatted"),
            "lat": result["geometry"]["lat"],
            "lng": result["geometry"]["lng"],
            "postcode": components.get("postcode"),
            "city": city,
            "state": state,
            "country": components.get("country"),
            "source": source,
            "updatedAt": datetime.utcnow().isoformat()
        }

    async def search(self, query: str) -> List[Dict[str, Any]]:
        if not self.api_key:
            return []
            
        cache_key = f"search:{query.lower()}"
        cached = await self._get_cached_response(cache_key)
        if cached:
            return cached

        async with httpx.AsyncClient() as client:
            try:
                response = await client.get(
                    self.BASE_URL,
                    params={
                        "q": query,
                        "key": self.api_key,
                        "limit": 5,
                        "no_annotations": 1
                    }
                )
                response.raise_for_status()
                data = response.json()
                
                results = [self._format_result(item, "search") for item in data.get("results", [])]
                
                self._cache_response(cache_key, results)
                return results
            except Exception as e:
                print(f"OpenCage Search Error: {e}")
                return []

    async def reverse_geocode(self, lat: float, lng: float) -> Optional[Dict[str, Any]]:
        if not self.api_key:
            return None
            
        cache_key = f"reverse:{lat},{lng}"
        cached = await self._get_cached_response(cache_key)
        if cached:
            return cached

        async with httpx.AsyncClient() as client:
            try:
                response = await client.get(
                    self.BASE_URL,
                    params={
                        "q": f"{lat}+{lng}",
                        "key": self.api_key,
                        "limit": 1,
                        "no_annotations": 1
                    }
                )
                response.raise_for_status()
                data = response.json()
                
                if data.get("results"):
                    result = self._format_result(data["results"][0], "gps")
                    self._cache_response(cache_key, result)
                    return result
                return None
            except Exception as e:
                print(f"OpenCage Reverse Geocode Error: {e}")
                return None
