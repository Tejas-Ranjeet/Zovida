import { Product, MarketplaceFilterState } from '@/types/marketplace';

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Dolo 650",
    brand: "Micro Labs",
    generic_name: "Paracetamol",
    dosage_form: "Tablet",
    strength: "650mg",
    price: 30,
    original_price: 35,
    is_rx_required: 0,
    manufacturer: "Micro Labs Ltd",
    image_url: "https://www.netmeds.com/images/product-v1/600x600/8231049/dolo_650_tablet_15s_0.jpg",
    description: "Dolo 650 Tablet helps relieve pain and fever by blocking the release of certain chemical messengers responsible for fever and pain.",
    category: "Fever & Pain",
    stock: 1000,
    rating: 4.8,
    review_count: 12500,
    is_bestseller: true,
    delivery_time: "1 hour",
    indications: ["Fever", "Headache", "Muscle Pain", "Dental Pain"],
    side_effects: ["Nausea", "Vomiting", "Stomach pain"],
    specifications: {
      "Contains": "Paracetamol (650mg)",
      "Pack Size": "15 Tablets"
    }
  },
  {
    id: 2,
    name: "Shelcal 500",
    brand: "Torrent Pharma",
    generic_name: "Calcium + Vitamin D3",
    dosage_form: "Tablet",
    strength: "500mg",
    price: 115,
    original_price: 130,
    is_rx_required: 0,
    manufacturer: "Torrent Pharmaceuticals Ltd",
    image_url: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&q=80&w=400",
    description: "Shelcal 500 Tablet is a nutritional supplement used to treat low blood calcium levels in people who do not get enough calcium from their diets.",
    category: "Vitamins & Supplements",
    stock: 500,
    rating: 4.7,
    review_count: 8900,
    is_bestseller: true,
    delivery_time: "1 day",
    indications: ["Calcium Deficiency", "Osteoporosis", "Weak Bones"],
    side_effects: ["Constipation", "Upset stomach"],
    specifications: {
      "Contains": "Elemental Calcium (500mg) + Vitamin D3 (250 IU)",
      "Pack Size": "15 Tablets"
    }
  },
  {
    id: 3,
    name: "Augmentin 625 Duo",
    brand: "GSK",
    generic_name: "Amoxycillin + Clavulanic Acid",
    dosage_form: "Tablet",
    strength: "625mg",
    price: 200,
    original_price: 223,
    is_rx_required: 1,
    manufacturer: "GlaxoSmithKline Pharmaceuticals Ltd",
    image_url: "https://images.unsplash.com/photo-1471864190276-a946b7327959?auto=format&fit=crop&q=80&w=400",
    description: "Augmentin 625 Duo Tablet is a penicillin-type of antibiotic that helps your body fight infections caused by bacteria.",
    category: "Antibiotics",
    stock: 200,
    rating: 4.6,
    review_count: 5400,
    is_bestseller: false,
    delivery_time: "2 days",
    indications: ["Bacterial Infections", "Ear Infections", "Urinary Tract Infections"],
    warnings: {
      pregnancy: "Safe if prescribed",
      alcohol: "Unsafe",
      driving: "Caution advised"
    },
    side_effects: ["Vomiting", "Nausea", "Diarrhea"],
    specifications: {
      "Contains": "Amoxycillin (500mg) + Clavulanic Acid (125mg)",
      "Pack Size": "10 Tablets"
    }
  },
  {
    id: 4,
    name: "Thyronorm 25mcg",
    brand: "Abbott",
    generic_name: "Thyroxine Sodium",
    dosage_form: "Tablet",
    strength: "25mcg",
    price: 180,
    original_price: 200,
    is_rx_required: 1,
    manufacturer: "Abbott",
    image_url: "https://www.netmeds.com/images/product-v1/600x600/8316792/thyronorm_25mcg_tablet_120s_0.jpg",
    description: "Thyronorm 25mcg Tablet is a medicine used to treat an underactive thyroid gland (hypothyroidism).",
    category: "Thyroid Care",
    stock: 800,
    rating: 4.9,
    review_count: 3200,
    is_bestseller: true,
    delivery_time: "1 day",
    indications: ["Hypothyroidism"],
    warnings: {
      pregnancy: "Safe if prescribed",
      alcohol: "Safe",
      driving: "Safe"
    },
    side_effects: ["Palpitations", "Nervousness"],
    specifications: {
      "Contains": "Thyroxine Sodium (25mcg)",
      "Pack Size": "120 Tablets"
    }
  },
  {
    id: 5,
    name: "Ciplox 500",
    brand: "Cipla",
    generic_name: "Ciprofloxacin",
    dosage_form: "Tablet",
    strength: "500mg",
    price: 45,
    original_price: 50,
    is_rx_required: 1,
    manufacturer: "Cipla Ltd",
    image_url: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&q=80&w=400",
    description: "Ciplox 500 Tablet is an antibiotic, used in the treatment of bacterial infections.",
    category: "Antibiotics",
    stock: 300,
    rating: 4.5,
    review_count: 2100,
    is_bestseller: false,
    delivery_time: "1 day",
    indications: ["Bacterial Infections"],
    side_effects: ["Nausea", "Diarrhea"],
    specifications: {
      "Contains": "Ciprofloxacin (500mg)",
      "Pack Size": "10 Tablets"
    }
  },
  {
    id: 6,
    name: "Volini Pain Relief Gel",
    brand: "Sun Pharma",
    generic_name: "Diclofenac",
    dosage_form: "Gel",
    strength: "30g",
    price: 135,
    original_price: 145,
    is_rx_required: 0,
    manufacturer: "Sun Pharmaceutical Industries Ltd",
    image_url: "https://images.unsplash.com/photo-1556228720-1987bad27997?auto=format&fit=crop&q=80&w=400",
    description: "Volini Gel is a pain relief gel that provides effective relief from muscle pain, strains, sprains, spasms and cramps.",
    category: "Pain Relief",
    stock: 600,
    rating: 4.8,
    review_count: 6700,
    is_bestseller: true,
    delivery_time: "1 hour",
    indications: ["Muscle Pain", "Back Pain", "Joint Pain"],
    side_effects: ["Skin irritation"],
    specifications: {
      "Contains": "Diclofenac Diethylamine",
      "Pack Size": "30g Tube"
    }
  },
  {
    id: 7,
    name: "Liv.52 DS",
    brand: "Himalaya",
    generic_name: "Ayurvedic Liver Care",
    dosage_form: "Tablet",
    strength: "DS",
    price: 175,
    original_price: 190,
    is_rx_required: 0,
    manufacturer: "The Himalaya Drug Company",
    image_url: "https://images.unsplash.com/photo-1512069772995-ec65ed45afd6?auto=format&fit=crop&q=80&w=400",
    description: "Liv.52 DS Tablet is a hepatoprotective herbal-mineral formulation that helps in the management of liver disorders.",
    category: "Ayurveda",
    stock: 400,
    rating: 4.9,
    review_count: 9800,
    is_bestseller: true,
    delivery_time: "2 days",
    indications: ["Liver Health", "Appetite"],
    side_effects: ["None reported"],
    specifications: {
      "Contains": "Herbal Ingredients",
      "Pack Size": "60 Tablets"
    }
  },
  {
    id: 8,
    name: "Pan 40",
    brand: "Alkem",
    generic_name: "Pantoprazole",
    dosage_form: "Tablet",
    strength: "40mg",
    price: 155,
    original_price: 168,
    is_rx_required: 1,
    manufacturer: "Alkem Laboratories Ltd",
    image_url: "https://images.unsplash.com/photo-1585435557343-3b092031a831?auto=format&fit=crop&q=80&w=400",
    description: "Pan 40 Tablet is a medicine that reduces the amount of acid produced in your stomach.",
    category: "Acidity & Gas",
    stock: 900,
    rating: 4.7,
    review_count: 7600,
    is_bestseller: true,
    delivery_time: "1 day",
    indications: ["Heartburn", "Acid Reflux", "Peptic Ulcer"],
    side_effects: ["Diarrhea", "Flatulence"],
    specifications: {
      "Contains": "Pantoprazole (40mg)",
      "Pack Size": "15 Tablets"
    }
  }
];

export const mockMarketplaceService = {
  getProducts: async (filters: MarketplaceFilterState) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    let filtered = [...MOCK_PRODUCTS];

    // Filter by Search Query
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.generic_name?.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q)
      );
    }

    // Filter by Price Range
    if (filters.priceRange) {
      filtered = filtered.filter(p => p.price >= filters.priceRange[0] && p.price <= filters.priceRange[1]);
    }

    // Filter by Rx Required
    if (filters.rxRequired) {
      filtered = filtered.filter(p => p.is_rx_required === 1);
    }

    // Filter by Dosage Forms
    if (filters.dosageForms && filters.dosageForms.length > 0) {
      filtered = filtered.filter(p => p.dosage_form && filters.dosageForms.includes(p.dosage_form));
    }

    // Filter by Brands
    if (filters.brands && filters.brands.length > 0) {
      filtered = filtered.filter(p => p.brand && filters.brands.includes(p.brand));
    }

    // Filter by Categories
    if (filters.categories && filters.categories.length > 0) {
      filtered = filtered.filter(p => p.category && filters.categories?.includes(p.category));
    }

    // Filter by Availability (Mock logic)
    if (filters.availability && filters.availability.length > 0) {
      if (filters.availability.includes('now')) {
        filtered = filtered.filter(p => p.delivery_time === '1 hour');
      }
      if (filters.availability.includes('stock')) {
        filtered = filtered.filter(p => (p.stock || 0) > 0);
      }
    }

    // Sort
    if (filters.sortBy) {
      switch (filters.sortBy) {
        case 'price_asc':
          filtered.sort((a, b) => a.price - b.price);
          break;
        case 'price_desc':
          filtered.sort((a, b) => b.price - a.price);
          break;
        case 'popular':
          filtered.sort((a, b) => (b.review_count || 0) - (a.review_count || 0));
          break;
        case 'fastest_delivery':
          // Simple mock sort: 1 hour < 1 day < 2 days
          const getHours = (t?: string) => {
             if (!t) return 999;
             if (t.includes('hour')) return 1;
             if (t.includes('day')) return parseInt(t) * 24;
             return 999;
          };
          filtered.sort((a, b) => getHours(a.delivery_time) - getHours(b.delivery_time));
          break;
      }
    }

    return filtered;
  },

  getProductById: async (id: number) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return MOCK_PRODUCTS.find(p => p.id === id);
  },

  getCategories: async () => {
    return Array.from(new Set(MOCK_PRODUCTS.map(p => p.category).filter(Boolean))) as string[];
  },

  getBrands: async () => {
    return Array.from(new Set(MOCK_PRODUCTS.map(p => p.brand).filter(Boolean))) as string[];
  }
};
