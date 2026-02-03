import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, ShoppingCart, Menu, PackageX, User, ShoppingBag, MapPin, Settings, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import ProductCard from '@/components/marketplace/ProductCard';
import MarketplaceSidebar from '@/components/marketplace/MarketplaceSidebar';
import { useCartStore } from '@/store/useCartStore';
import { useLocationStore } from '@/store/locationStore';
import { LocationButton } from '@/components/location/LocationButton';
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { marketplaceService } from '@/services/marketplaceService';
import { Product, MarketplaceFilterState } from '@/types/marketplace';

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { useTranslation } from 'react-i18next';
import { ZovidaMedsLogo } from '@/components/logos/ZovidaMedsLogo';
import MarketplaceHeroCarousel from '@/components/marketplace/MarketplaceHeroCarousel';
import { MedicineSearchAutocomplete } from '@/components/marketplace/MedicineSearchAutocomplete';
import { useUserStore } from '@/store/userStore';

const CATEGORIES = [
  "All",
  "Fever & Pain",
  "Antibiotics",
  "Vitamins & Supplements",
  "Thyroid Care",
  "Ayurveda",
  "Acidity & Digestion",
  "Diabetes",
  "Heart & BP",
  "Allergy & Cold",
  "First Aid & Topicals"
];

const MarketplaceHome = () => {
  const { user, fetchUser, logout } = useUserStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<MarketplaceFilterState>({
    priceRange: [0, 5000],
    rxRequired: false,
    dosageForms: [],
    brands: [],
    sortBy: 'popular',
    availability: [],
    categories: []
  });
  
  const navigate = useNavigate();
  const { items } = useCartStore();
  const { currentLocation } = useLocationStore();
  const { t } = useTranslation();
  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  useEffect(() => {
    // Fetch user if not already loaded and we have a user ID
    if (!user) {
      const userId = localStorage.getItem('zovida_user_id');
      if (userId) {
        fetchUser(userId);
      }
    }
  }, [user, fetchUser]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const currentFilters: MarketplaceFilterState = {
        ...filters,
        searchQuery: search,
        categories: activeCategory !== 'All' ? [activeCategory] : [],
        lat: currentLocation?.lat,
        lng: currentLocation?.lng
      };

      const data = await marketplaceService.getProducts(currentFilters);
      setProducts(data);
    } catch (error) {
      toast.error(t('marketplace.load_error'));
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [filters, search, activeCategory, currentLocation, t]);

  useEffect(() => {
    // Debounce search
    const timer = setTimeout(() => {
      fetchProducts();
    }, 500);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20 font-sans">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-200">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden hover:bg-slate-100 dark:hover:bg-slate-800">
                <Menu size={24} />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] sm:w-[400px] p-0">
               <div className="p-6 h-full overflow-y-auto">
                 <h2 className="text-lg font-bold mb-4">{t('marketplace.filters')}</h2>
                 <MarketplaceSidebar filters={filters} setFilters={setFilters} />
               </div>
            </SheetContent>
          </Sheet>

          <Link to="/" className="flex items-center gap-1 hover:opacity-90 transition-opacity">
            <ZovidaMedsLogo size="md" />
          </Link>
          
          <LocationButton className="hidden lg:flex mr-2" />
          
          <div className="hidden md:flex flex-1 max-w-xl relative mx-4">
            <MedicineSearchAutocomplete 
              onQueryChange={setSearch}
              onSearch={setSearch}
              placeholder={t('marketplace.search_placeholder')}
            />
          </div>

          <div className="flex items-center gap-3 md:gap-6">

            <Button variant="ghost" size="icon" className="relative hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/20 text-slate-700 dark:text-slate-200" onClick={() => navigate('/cart')}>
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-950 animate-in zoom-in duration-300">
                  {cartCount}
                </span>
              )}
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Avatar className="h-9 w-9 cursor-pointer hover:ring-2 ring-blue-500 transition-all">
                  <AvatarImage src="" /> {/* Removed cartoon avatar */}
                  <AvatarFallback className="bg-slate-900 text-white font-medium">
                    {user?.name ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'JD'}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user?.name || 'John Doe'}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user?.email || 'john.doe@example.com'}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/profile', { state: { tab: 'profile' } })}>
                  <User className="mr-2 h-4 w-4" />
                  <span>My Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/profile', { state: { tab: 'orders' } })}>
                  <ShoppingBag className="mr-2 h-4 w-4" />
                  <span>My Orders</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/profile', { state: { tab: 'addresses' } })}>
                  <MapPin className="mr-2 h-4 w-4" />
                  <span>Addresses</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/profile', { state: { tab: 'settings' } })}>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => {
                   logout();
                   navigate('/auth');
                }}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        
        {/* Category Pills */}
        <div className="container mx-auto px-4 py-3 overflow-x-auto no-scrollbar border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            {CATEGORIES.map(cat => (
              <Button
                key={cat}
                variant={activeCategory === cat ? "default" : "outline"}
                size="sm"
                className={`rounded-full whitespace-nowrap px-4 h-8 text-xs font-medium transition-all duration-300 ${
                  activeCategory === cat 
                    ? "bg-slate-900 text-white shadow-md transform scale-105" 
                    : "border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900"
                }`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        
        {/* Hero Banner */}
        <MarketplaceHeroCarousel />

        <div className="flex flex-col md:flex-row gap-8 items-start">
          {/* Sidebar (Desktop) */}
          <aside className="hidden md:block w-72 shrink-0 sticky top-40 z-30">
            <MarketplaceSidebar filters={filters} setFilters={setFilters} />
          </aside>

          {/* Product Grid */}
          <div className="flex-1 w-full min-h-[500px]">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <ProductCard key={i} product={{} as Product} loading={true} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-full">
                  <PackageX className="h-12 w-12 text-slate-400" />
                </div>
                <div className="max-w-xs">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('marketplace.no_products')}</h3>
                  <p className="text-sm text-slate-500 mt-1">{t('marketplace.no_products_desc')}</p>
                </div>
                <Button 
                  variant="outline"
                  onClick={() => {
                    setSearch('');
                    setActiveCategory('All');
                    setFilters({
                      priceRange: [0, 5000],
                      rxRequired: false,
                      dosageForms: [],
                      brands: [],
                      sortBy: 'popular',
                      availability: [],
                      categories: []
                    });
                  }}
                >
                  {t('marketplace.clear_filters')}
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-in fade-in duration-500 slide-in-from-bottom-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketplaceHome;
