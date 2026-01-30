import { endpoints } from "@/lib/api";

const CACHE_KEY_PREFIX = 'zovida_trans_';

interface TranslationCache {
  [key: string]: string;
}

const getCache = (lang: string): TranslationCache => {
  try {
    const cached = localStorage.getItem(`${CACHE_KEY_PREFIX}${lang}`);
    return cached ? JSON.parse(cached) : {};
  } catch {
    return {};
  }
};

const setCache = (lang: string, cache: TranslationCache) => {
  try {
    localStorage.setItem(`${CACHE_KEY_PREFIX}${lang}`, JSON.stringify(cache));
  } catch {
    // Ignore storage errors
  }
};

export const translateText = async (text: string, targetLang: string): Promise<string> => {
  if (!text) return "";
  if (targetLang === 'en') return text; // Assuming source is English

  // Check cache
  const cache = getCache(targetLang);
  const cacheKey = btoa(text.slice(0, 50) + text.length); // Simple hash-like key
  if (cache[cacheKey]) {
    return cache[cacheKey];
  }

  try {
    const response = await fetch(endpoints.translate, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        target_lang: targetLang
      }),
    });

    if (!response.ok) {
      throw new Error('Translation failed');
    }

    const data = await response.json();
    const translatedText = data.translated;

    // Save to cache
    cache[cacheKey] = translatedText;
    setCache(targetLang, cache);

    return translatedText;
  } catch (error) {
    console.error('Translation service error:', error);
    return text; // Fallback to original
  }
};

export const translateBatch = async (texts: string[], targetLang: string): Promise<string[]> => {
  if (!texts.length) return [];
  if (targetLang === 'en') return texts;

  // Ideally we should implement batch caching/fetching, 
  // but for now let's just use single calls in parallel or update backend to support batch better if needed.
  // The backend DOES support batch if we send a list.
  
  try {
     const response = await fetch(endpoints.translate, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: texts,
        target_lang: targetLang
      }),
    });

    if (!response.ok) throw new Error("Batch translation failed");
    
    const data = await response.json();
    return data.translated; // Should be string[]
  } catch (error) {
    console.error('Batch translation error:', error);
    return texts;
  }
};
