import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Index from "./pages/Index";
import ScanPage from "./pages/ScanPage";
import ResultsPage from "./pages/ResultsPage";
import DoctorsPage from "./pages/DoctorsPage";
import AuthPage from "./pages/AuthPage";
import ForgotPassword from "./pages/ForgotPassword";
import SOSPage from "./pages/SOSPage";
import FamilyPage from "./pages/FamilyPage";
import HistoryPage from "./pages/HistoryPage";
import PassportPage from "./pages/PassportPage";
import ProfilePage from "./pages/ProfilePage";
import CommunityPage from "./pages/CommunityPage";
import MedicationTimelinePage from "./pages/MedicationTimelinePage";
import NotFound from "./pages/NotFound";
import ZovidaChatbot from "./components/ZovidaChatbot";
import NetworkStatus from "./components/NetworkStatus";
import ReminderService from "./components/ReminderService";
import DoctorLogin from "./pages/doctor/DoctorLogin";
import DoctorSignup from "./pages/doctor/DoctorSignup";
import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import { DoctorPatients, DoctorConsultations, DoctorPayments, DoctorSettings } from "./pages/doctor/DoctorPages";
import PharmacistLogin from "./pages/pharmacist/PharmacistLogin";
import PharmacistSignup from "./pages/pharmacist/PharmacistSignup";
import PharmacistDashboard from "./pages/pharmacist/PharmacistDashboard";
import { PharmacistRequests, PharmacistPayments, PharmacistSettings, PharmacistOrders } from "./pages/pharmacist/PharmacistPages";
import AdminDashboard from "./pages/admin/AdminDashboard";
import MarketplaceHome from "./pages/marketplace/MarketplaceHome";
import MarketplaceLoadingPage from "./pages/marketplace/MarketplaceLoadingPage";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminApprovals from "./pages/admin/AdminApprovals";
import AdminUsers from "./pages/admin/AdminUsers";
import RefillPage from "./pages/RefillPage";
import ProductDetails from "./pages/marketplace/ProductDetails";
import CartPage from "./pages/marketplace/CartPage";
import CheckoutPage from "./pages/marketplace/CheckoutPage";
import OrderSuccessPage from "./pages/marketplace/OrderSuccessPage";
import OrderHistory from "./pages/marketplace/OrderHistory";
const OrderDetailsPage = lazy(() => import("./pages/marketplace/OrderDetailsPage"));
const ConsultationRoom = lazy(() => import("./pages/ConsultationRoom"));
import DashboardLayout from "./components/layouts/DashboardLayout";

// Static Pages
import AboutPage from "./pages/company/AboutPage";
import ExpertsPage from "./pages/company/ExpertsPage";
import EditorialPolicyPage from "./pages/company/EditorialPolicyPage";
import BlogPage from "./pages/company/BlogPage";
import BlogPostPage from "./pages/company/BlogPostPage";
import TermsPage from "./pages/legal/TermsPage";
import PrivacyPage from "./pages/legal/PrivacyPage";
import CookiePolicyPage from "./pages/legal/CookiePolicyPage";
import SecurityPage from "./pages/legal/SecurityPage";
import ContactPage from "./pages/support/ContactPage";
import FAQPage from "./pages/support/FAQPage";
import HelpCenterPage from "./pages/support/HelpCenterPage";
import AccessibilityPage from "./pages/support/AccessibilityPage";
import ComingSoonPage from "./pages/ComingSoonPage";
import ScrollToTop from "./components/ScrollToTop";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const userId = localStorage.getItem('zovida_user_id');
  if (!userId) {
    return <Navigate to="/auth" replace />;
  }
  return <>{children}</>;
};

const ChatbotWrapper = () => {
  const location = useLocation();
  const pathname = location.pathname;
  
  // Hide on auth pages and all professional/admin dashboards
  if (pathname === '/auth' || 
      pathname === '/scan' ||
      pathname.startsWith('/admin') || 
      pathname.startsWith('/doctor') || 
      pathname.startsWith('/pharmacy') ||
      pathname.startsWith('/marketplace') ||
      pathname.startsWith('/cart') ||
      pathname.startsWith('/checkout') ||
      pathname.startsWith('/order')) {
    return null;
  }
  
  return <ZovidaChatbot />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <ScrollToTop />
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          <NetworkStatus />
          <ReminderService />
          <Routes>
            {/* Static Pages */}
            <Route path="/about" element={<Suspense fallback={<div className="p-8">Loading...</div>}><AboutPage /></Suspense>} />
            <Route path="/experts" element={<Suspense fallback={<div className="p-8">Loading...</div>}><ExpertsPage /></Suspense>} />
            <Route path="/editorial-policy" element={<Suspense fallback={<div className="p-8">Loading...</div>}><EditorialPolicyPage /></Suspense>} />
            <Route path="/blog" element={<Suspense fallback={<div className="p-8">Loading...</div>}><BlogPage /></Suspense>} />
            <Route path="/blog/:id" element={<Suspense fallback={<div className="p-8">Loading...</div>}><BlogPostPage /></Suspense>} />
            
            <Route path="/terms" element={<Suspense fallback={<div className="p-8">Loading...</div>}><TermsPage /></Suspense>} />
            <Route path="/privacy" element={<Suspense fallback={<div className="p-8">Loading...</div>}><PrivacyPage /></Suspense>} />
            <Route path="/cookie-policy" element={<Suspense fallback={<div className="p-8">Loading...</div>}><CookiePolicyPage /></Suspense>} />
            <Route path="/security" element={<Suspense fallback={<div className="p-8">Loading...</div>}><SecurityPage /></Suspense>} />
            
            <Route path="/help" element={<Suspense fallback={<div className="p-8">Loading...</div>}><HelpCenterPage /></Suspense>} />
            <Route path="/faq" element={<Suspense fallback={<div className="p-8">Loading...</div>}><FAQPage /></Suspense>} />
            <Route path="/contact" element={<Suspense fallback={<div className="p-8">Loading...</div>}><ContactPage /></Suspense>} />
            <Route path="/accessibility" element={<Suspense fallback={<div className="p-8">Loading...</div>}><AccessibilityPage /></Suspense>} />

            {/* Doctor Routes */}
            <Route path="/doctor/login" element={<DoctorLogin />} />
            <Route path="/doctor/signup" element={<DoctorSignup />} />
            <Route path="/doctor" element={<DashboardLayout role="doctor" />}>
              <Route path="dashboard" element={<Suspense fallback={<div className="p-8">Loading...</div>}><DoctorDashboard /></Suspense>} />
              <Route path="patients" element={<Suspense fallback={<div className="p-8">Loading...</div>}><DoctorPatients /></Suspense>} />
              <Route path="consultations" element={<Suspense fallback={<div className="p-8">Loading...</div>}><DoctorConsultations /></Suspense>} />
              <Route path="payments" element={<Suspense fallback={<div className="p-8">Loading...</div>}><DoctorPayments /></Suspense>} />
              <Route path="settings" element={<Suspense fallback={<div className="p-8">Loading...</div>}><DoctorSettings /></Suspense>} />
            </Route>

            {/* Pharmacist Routes */}
            <Route path="/pharmacy/login" element={<PharmacistLogin />} />
            <Route path="/pharmacy/signup" element={<PharmacistSignup />} />
            <Route path="/pharmacy" element={<DashboardLayout role="pharmacist" />}>
              <Route path="dashboard" element={<Suspense fallback={<div className="p-8">Loading...</div>}><PharmacistDashboard /></Suspense>} />
              <Route path="orders" element={<Suspense fallback={<div className="p-8">Loading...</div>}><PharmacistOrders /></Suspense>} />
              <Route path="requests" element={<Suspense fallback={<div className="p-8">Loading...</div>}><PharmacistRequests /></Suspense>} />
              <Route path="payments" element={<Suspense fallback={<div className="p-8">Loading...</div>}><PharmacistPayments /></Suspense>} />
              <Route path="settings" element={<Suspense fallback={<div className="p-8">Loading...</div>}><PharmacistSettings /></Suspense>} />
            </Route>

            {/* Marketplace Routes */}
            <Route path="/marketplace-loading" element={<MarketplaceLoadingPage />} />
            <Route path="/marketplace" element={<Suspense fallback={<div className="p-8">Loading...</div>}><MarketplaceHome /></Suspense>} />
            <Route path="/marketplace/product/:id" element={<Suspense fallback={<div className="p-8">Loading...</div>}><ProductDetails /></Suspense>} />
            <Route path="/cart" element={<Suspense fallback={<div className="p-8">Loading...</div>}><CartPage /></Suspense>} />
            <Route path="/checkout" element={<Suspense fallback={<div className="p-8">Loading...</div>}><CheckoutPage /></Suspense>} />
            <Route path="/marketplace/order-success/:id" element={<Suspense fallback={<div className="p-8">Loading...</div>}><OrderSuccessPage /></Suspense>} />
            <Route path="/orders" element={<Suspense fallback={<div className="p-8">Loading...</div>}><OrderHistory /></Suspense>} />
            <Route path="/order/:id" element={<Suspense fallback={<div className="p-8">Loading...</div>}><OrderDetailsPage /></Suspense>} />

            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="approvals" element={<AdminApprovals />} />
              <Route path="users" element={<AdminUsers />} />
              <Route index element={<Navigate to="dashboard" replace />} />
            </Route>

            <Route path="/auth" element={<AuthPage />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/" element={<Index />} />
            <Route path="/scan" element={<ProtectedRoute><ScanPage /></ProtectedRoute>} />
            <Route path="/results" element={<ProtectedRoute><ResultsPage /></ProtectedRoute>} />
            <Route path="/doctors" element={<ProtectedRoute><DoctorsPage /></ProtectedRoute>} />
            <Route path="/sos" element={<ProtectedRoute><SOSPage /></ProtectedRoute>} />
            <Route path="/family" element={<ProtectedRoute><FamilyPage /></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
            <Route path="/timeline" element={<ProtectedRoute><MedicationTimelinePage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/community" element={<ProtectedRoute><CommunityPage /></ProtectedRoute>} />
            <Route path="/passport/:id" element={<PassportPage />} />
            <Route path="/refill/:id" element={<RefillPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <ChatbotWrapper />
          <Toaster />
          <Sonner />
        </div>
      </TooltipProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
