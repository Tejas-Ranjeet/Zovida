import StaticPageLayout from '@/components/layouts/StaticPageLayout';
import { Search, HelpCircle, Book, MessageCircle, Settings, FileText, Smartphone, CreditCard } from 'lucide-react';
import { Link } from 'react-router-dom';

const HelpCenterPage = () => {
  const categories = [
    {
      icon: <Book className="w-6 h-6 text-blue-600" />,
      title: "Getting Started",
      description: "New to Zovida? Learn the basics of setting up your account and profile.",
      link: "/help/getting-started"
    },
    {
      icon: <Smartphone className="w-6 h-6 text-purple-600" />,
      title: "App Features",
      description: "Guides on using the interaction checker, medication reminders, and family dashboard.",
      link: "/help/features"
    },
    {
      icon: <Settings className="w-6 h-6 text-slate-600" />,
      title: "Account & Settings",
      description: "Manage your password, email preferences, and connected devices.",
      link: "/help/account"
    },
    {
      icon: <CreditCard className="w-6 h-6 text-green-600" />,
      title: "Billing & Subscriptions",
      description: "Information about our free and premium plans, payment methods, and invoices.",
      link: "/help/billing"
    },
    {
      icon: <FileText className="w-6 h-6 text-amber-600" />,
      title: "Data & Privacy",
      description: "How to export your data, manage permissions, and understand our privacy practices.",
      link: "/help/privacy"
    },
    {
      icon: <MessageCircle className="w-6 h-6 text-rose-600" />,
      title: "Contact Support",
      description: "Still stuck? Reach out to our support team for personalized assistance.",
      link: "/contact"
    }
  ];

  return (
    <StaticPageLayout 
      title="Help Center" 
      subtitle="How can we help you today?"
      showHero={false}
    >
      <div className="space-y-12">
        {/* Hero Search Section */}
        <section className="bg-slate-900 text-white rounded-3xl p-8 md:p-12 text-center relative overflow-hidden -mt-8 mb-12">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at center, #6366f1 0%, transparent 70%)' }} />
          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <h1 className="text-3xl md:text-4xl font-bold">How can we help you?</h1>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search for articles, guides, and more..." 
                className="w-full pl-12 pr-4 py-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary backdrop-blur-sm"
              />
            </div>
          </div>
        </section>

        {/* Categories Grid */}
        <section className="not-prose">
          <h2 className="text-2xl font-bold mb-6 text-slate-900 dark:text-white">Browse by Category</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category, index) => (
              <Link 
                key={index} 
                to={category.link}
                className="group p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-primary/50 hover:shadow-md transition-all"
              >
                <div className="mb-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg w-fit group-hover:scale-110 transition-transform">
                  {category.icon}
                </div>
                <h3 className="font-bold text-lg mb-2 text-slate-900 dark:text-white group-hover:text-primary transition-colors">
                  {category.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm">
                  {category.description}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* FAQ Teaser */}
        <section className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-8 text-center border border-slate-100 dark:border-slate-800">
          <HelpCircle className="w-12 h-12 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2 text-slate-900 dark:text-white">Common Questions</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6 max-w-2xl mx-auto">
            Find quick answers to the most frequently asked questions about Zovida.
          </p>
          <Link 
            to="/faq" 
            className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-primary text-white font-medium hover:bg-primary/90 transition-colors"
          >
            Visit FAQ Page
          </Link>
        </section>
      </div>
    </StaticPageLayout>
  );
};

export default HelpCenterPage;
