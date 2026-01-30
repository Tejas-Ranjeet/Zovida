import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Loader2, Pill, ChevronRight, X, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { marketplaceService } from '@/services/marketplaceService';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

interface AutocompleteResult {
  id: number;
  name: string;
  generic_name?: string;
  brand?: string;
  dosage_form?: string;
  strength?: string;
  price: number;
  is_rx_required: boolean;
  image_url?: string;
  stock: number;
}

interface MedicineSearchAutocompleteProps {
  onSearch?: (query: string) => void;
  onQueryChange?: (query: string) => void;
  className?: string;
  placeholder?: string;
}

export const MedicineSearchAutocomplete = ({ 
  onSearch, 
  onQueryChange,
  className,
  placeholder = "Search medicines, health products..." 
}: MedicineSearchAutocompleteProps) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<AutocompleteResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const escapeRegExp = (string: string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  };

  // Handle outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.length >= 2) {
        setLoading(true);
        setIsOpen(true);
        try {
          const data = await marketplaceService.searchAutocomplete(query);
          setResults(data);
        } catch (error) {
          console.error("Search failed", error);
          setResults([]);
        } finally {
          setLoading(false);
        }
      } else {
        setResults([]);
        setIsOpen(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < results.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > -1 ? prev - 1 : prev));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex > -1 && results[selectedIndex]) {
        handleSelect(results[selectedIndex]);
      } else {
        setIsOpen(false);
        onSearch?.(query);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const handleSelect = (product: AutocompleteResult) => {
    setQuery(product.name);
    setIsOpen(false);
    navigate(`/marketplace/product/${product.id}`);
  };

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4 pointer-events-none" />
        <Input
          ref={inputRef}
          placeholder={placeholder}
          className="pl-10 h-11 rounded-xl bg-white/80 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary/20 transition-all shadow-sm"
          value={query}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            onQueryChange?.(val);
            if (!isOpen && val.length >= 2) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (query.length >= 2 && results.length > 0) setIsOpen(true);
          }}
        />
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
          </div>
        )}
        {!loading && query.length > 0 && (
          <button 
            onClick={() => {
              setQuery('');
              onQueryChange?.('');
              setResults([]);
              setIsOpen(false);
              inputRef.current?.focus();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && query.length >= 2 && (
        <Card className="absolute top-full left-0 right-0 mt-2 z-50 overflow-hidden shadow-xl border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-200">
          <div className="max-h-[60vh] overflow-y-auto">
            {results.length > 0 ? (
              <div className="py-2">
                {results.map((product, index) => (
                  <div
                    key={product.id}
                    onClick={() => handleSelect(product)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={cn(
                      "px-4 py-3 flex items-start gap-3 cursor-pointer transition-colors border-b border-slate-50 dark:border-slate-800 last:border-0",
                      index === selectedIndex ? "bg-slate-50 dark:bg-slate-800" : "hover:bg-slate-50 dark:hover:bg-slate-800"
                    )}
                  >
                    {/* Product Image or Fallback Icon */}
                    <div className="shrink-0 w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-900 flex items-center justify-center overflow-hidden border border-slate-200 dark:border-slate-700">
                      {product.image_url ? (
                        <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                      ) : (
                        <Pill className="h-5 w-5 text-slate-400" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-medium text-sm text-slate-900 dark:text-slate-100 truncate">
                          <span dangerouslySetInnerHTML={{
                            __html: product.name.replace(new RegExp(`(${escapeRegExp(query)})`, 'gi'), '<span class="text-primary font-bold">$1</span>')
                          }} />
                        </h4>
                        <span className="text-sm font-semibold text-primary shrink-0">
                          ₹{product.price}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                        <span className="truncate max-w-[120px]">{product.generic_name || product.brand}</span>
                        {product.dosage_form && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-slate-300" />
                            <span>{product.dosage_form}</span>
                          </>
                        )}
                        {product.strength && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-slate-300" />
                            <span>{product.strength}</span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mt-1.5">
                        {product.is_rx_required && (
                          <Badge variant="outline" className="h-4 px-1 text-[10px] border-amber-200 text-amber-700 bg-amber-50">
                            Rx Required
                          </Badge>
                        )}
                        {product.stock < 10 && product.stock > 0 && (
                          <span className="text-[10px] text-orange-600 font-medium">
                            Only {product.stock} left
                          </span>
                        )}
                      </div>
                    </div>

                    <ChevronRight className="h-4 w-4 text-slate-300 self-center" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                {loading ? (
                   <span className="text-sm">Searching...</span>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <AlertCircle className="h-8 w-8 text-slate-300" />
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400">No medicines found</p>
                    <p className="text-xs text-slate-400">Try searching for a different brand or salt</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};
