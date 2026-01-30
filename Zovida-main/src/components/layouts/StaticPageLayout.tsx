import { useState, ReactNode } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ManualEntryModal from '@/components/ManualEntryModal';
import { motion } from 'framer-motion';

interface StaticPageLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  showHero?: boolean;
}

const StaticPageLayout = ({ children, title, subtitle, showHero = true }: StaticPageLayoutProps) => {
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header onManualEntry={() => setIsManualModalOpen(true)} />
      
      <main className="flex-grow pt-28">
        {showHero && title && (
          <section className="relative bg-slate-50 dark:bg-slate-900/50 py-16 md:py-24 overflow-hidden">
            <div className="absolute inset-0 -z-10" style={{ backgroundImage: 'var(--grid-pattern)', backgroundSize: '40px 40px', opacity: 0.5 }} />
            <div className="container px-4">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-3xl mx-auto text-center space-y-4"
              >
                <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 leading-relaxed">
                    {subtitle}
                  </p>
                )}
              </motion.div>
            </div>
          </section>
        )}
        
        <div className="container px-4 py-12 md:py-16">
          <div 
            className="max-w-4xl mx-auto prose prose-slate dark:prose-invert lg:prose-lg"
          >
            {children}
          </div>
        </div>
      </main>

      <Footer />

      <ManualEntryModal 
        isOpen={isManualModalOpen} 
        onClose={() => setIsManualModalOpen(false)} 
      />
    </div>
  );
};

export default StaticPageLayout;
