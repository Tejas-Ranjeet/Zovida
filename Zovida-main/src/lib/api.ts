
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://zovida-backend-1-1065154586628.asia-south1.run.app';

interface Endpoints {
  auth: {
    login: string;
    loginOtp: string;
    requestOtp: string;
    register: string;
    google: string;
  };
  prescriptions: {
    scan: string;
    manual: string;
    upload: string;
    timeline: (userId: string | number) => string;
  };
  history: (userId: string | number) => string;
  users: {
    profile: (userId: string | number) => string;
  };
  reminders: {
    get: (userId: string | number) => string;
    create: string;
    update: (id: string | number) => string;
    delete: (id: string | number) => string;
  };
  family: {
    get: (userId: string | number) => string;
    add: string;
    update: (id: string | number) => string;
    delete: (id: string | number) => string;
  };
  passport: {
    save: string;
    get: (id: string) => string;
    share: (id: string) => string;
    shares: (id: string) => string;
    revokeShare: string;
    auditLogs: (id: string) => string;
    getShared: (token: string) => string;
  };
  merge: {
    createSession: string;
    addPrescription: (sessionId: string) => string;
    computeRisk: (sessionId: string) => string;
  };
  admin: {
    verifyUser: string;
    stats: string;
    pendingUsers: string;
    users: string;
  };
  doctor: {
    dashboardStats: (id: string | number) => string;
    scribeAnalyze: string;
  };
  pharmacist: {
    dashboardStats: (id: string | number) => string;
    inventory: (id: string | number) => string;
    updateInventory: string;
    orders: (id: string | number) => string;
    updateOrderStatus: (id: string | number) => string;
    searchProducts: (query: string) => string;
  };
  analytics: {
    adminOverview: string;
    doctorMe: string;
    pharmacyMe: string;
  };
  refill: {
    fromPassport: (passportId: string) => string;
    pharmacies: string;
    checkout: string;
  };
  marketplace: {
    products: string;
    productDetails: (id: string | number) => string;
    categories: string;
    brands: string;
    cart: (userId: string | number) => string;
    addToCart: string;
    removeFromCart: (userId: string | number, productId: string | number) => string;
    updateCartItem: string;
    deliveryQuote: string;
    checkout: string;
    orders: (userId: string | number) => string;
    pharmacies: (limit?: number) => string;
  };
  community: {
    posts: string;
    aiSummary: (meds: string) => string;
    matchingStats: (meds: string) => string;
  };
  alerts: {
    get: string;
    report: string;
  };
  translate: string;
  location: {
    search: (q: string) => string;
    reverse: (lat: number, lng: number) => string;
    save: string;
  };
  ml: {
    chat: string;
    analyze: string;
  };
  payments: {
    createIntent: string;
    confirmIntent: string;
    getIntent: (id: string) => string;
  };
}

export const endpoints: Endpoints = {
  auth: {
    login: `${API_BASE_URL}/auth/login`,
    loginOtp: `${API_BASE_URL}/auth/login-otp`,
    requestOtp: `${API_BASE_URL}/auth/request-otp`,
    register: `${API_BASE_URL}/auth/register`,
    google: `${API_BASE_URL}/auth/google`,
  },
  prescriptions: {
    scan: `${API_BASE_URL}/prescriptions/scan`,
    manual: `${API_BASE_URL}/prescriptions/manual`,
    upload: `${API_BASE_URL}/prescriptions/upload`,
    timeline: (userId: string | number) => `${API_BASE_URL}/prescriptions/timeline/${userId}`,
  },
  history: (userId: string | number) => `${API_BASE_URL}/history/${userId}`,
  users: {
    profile: (userId: string | number) => `${API_BASE_URL}/users/profile/${userId}`,
  },
  reminders: {
    get: (userId: string | number) => `${API_BASE_URL}/reminders/${userId}`,
    create: `${API_BASE_URL}/reminders/`,
    update: (id: string | number) => `${API_BASE_URL}/reminders/${id}`,
    delete: (id: string | number) => `${API_BASE_URL}/reminders/${id}`,
  },
  family: {
    get: (userId: string | number) => `${API_BASE_URL}/family/${userId}`,
    add: `${API_BASE_URL}/family/`,
    update: (id: string | number) => `${API_BASE_URL}/family/${id}`,
    delete: (id: string | number) => `${API_BASE_URL}/family/${id}`,
  },
  passport: {
    save: `${API_BASE_URL}/passport/save`,
    get: (id: string) => `${API_BASE_URL}/passport/${id}`,
    share: (id: string) => `${API_BASE_URL}/passport/${id}/share`,
    shares: (id: string) => `${API_BASE_URL}/passport/${id}/shares`,
    revokeShare: `${API_BASE_URL}/passport/revoke`,
    auditLogs: (id: string) => `${API_BASE_URL}/passport/${id}/audit`,
    getShared: (token: string) => `${API_BASE_URL}/passport/shared/${token}`,
  },
  merge: {
    createSession: `${API_BASE_URL}/merge-sessions`,
    addPrescription: (sessionId: string) => `${API_BASE_URL}/merge-sessions/${sessionId}/add-prescription`,
    computeRisk: (sessionId: string) => `${API_BASE_URL}/merge-sessions/${sessionId}/compute-risk`,
  },
  admin: {
    verifyUser: `${API_BASE_URL}/admin/verify-user`,
    stats: `${API_BASE_URL}/admin/stats`,
    pendingUsers: `${API_BASE_URL}/admin/pending-users`,
    users: `${API_BASE_URL}/admin/users`,
  },
  doctor: {
    dashboardStats: (id: string | number) => `${API_BASE_URL}/doctor/dashboard-stats/${id}`,
    scribeAnalyze: `${API_BASE_URL}/doctor/scribe/analyze`,
  },
  pharmacist: {
    dashboardStats: (id: string | number) => `${API_BASE_URL}/pharmacist/dashboard-stats/${id}`,
    inventory: (id: string | number) => `${API_BASE_URL}/pharmacist/inventory/${id}`,
    updateInventory: `${API_BASE_URL}/pharmacist/inventory/update`,
    orders: (id: string | number) => `${API_BASE_URL}/pharmacist/orders/${id}`,
    updateOrderStatus: (id: string | number) => `${API_BASE_URL}/pharmacist/orders/${id}/status`,
    searchProducts: (query: string) => `${API_BASE_URL}/pharmacist/products/search?q=${query}`,
  },
  analytics: {
    adminOverview: `${API_BASE_URL}/analytics/admin/overview`,
    doctorMe: `${API_BASE_URL}/analytics/doctor/me`,
    pharmacyMe: `${API_BASE_URL}/analytics/pharmacy/me`,
  },
  refill: {
    fromPassport: (passportId: string) => `${API_BASE_URL}/refill/from-passport/${passportId}`,
    pharmacies: `${API_BASE_URL}/refill/pharmacies`,
    checkout: `${API_BASE_URL}/refill/checkout`,
  },
  marketplace: {
    products: `${API_BASE_URL}/marketplace/products`,
    productDetails: (id: string | number) => `${API_BASE_URL}/marketplace/products/${id}`,
    categories: `${API_BASE_URL}/marketplace/categories`,
    brands: `${API_BASE_URL}/marketplace/brands`,
    cart: (userId: string | number) => `${API_BASE_URL}/marketplace/cart/${userId}`,
    addToCart: `${API_BASE_URL}/marketplace/cart/add`,
    removeFromCart: (userId: string | number, productId: string | number) => `${API_BASE_URL}/marketplace/cart/${userId}/${productId}`,
    updateCartItem: `${API_BASE_URL}/marketplace/cart/update`,
    deliveryQuote: `${API_BASE_URL}/marketplace/delivery/quote`,
    checkout: `${API_BASE_URL}/marketplace/checkout`,
    orders: (userId: string | number) => `${API_BASE_URL}/marketplace/orders/${userId}`,
    pharmacies: (limit: number = 5) => `${API_BASE_URL}/refill/pharmacies?limit=${limit}`,
  },
  community: {
    posts: `${API_BASE_URL}/community/posts`,
    aiSummary: (meds: string) => `${API_BASE_URL}/community/ai-summary?meds=${meds}`,
    matchingStats: (meds: string) => `${API_BASE_URL}/community/stats/matching-profile?meds=${meds}`,
  },
  alerts: {
    get: `${API_BASE_URL}/alerts`,
    report: `${API_BASE_URL}/alerts/report`,
  },
  translate: `${API_BASE_URL}/translate/`,
  location: {
    search: (q: string) => `${API_BASE_URL}/location/search?q=${encodeURIComponent(q)}`,
    reverse: (lat: number, lng: number) => `${API_BASE_URL}/location/reverse?lat=${lat}&lng=${lng}`,
    save: `${API_BASE_URL}/location/save`,
  },
  ml: {
    chat: `${API_BASE_URL}/ml/chat`,
    analyze: `${API_BASE_URL}/ml/analyze`,
  },
  payments: {
    createIntent: `${API_BASE_URL}/payments/create-payment-intent`,
    confirmIntent: `${API_BASE_URL}/payments/confirm-payment-intent`,
    getIntent: (id: string) => `${API_BASE_URL}/payments/payment-intent/${id}`,
  },
};
