import StaticPageLayout from '@/components/layouts/StaticPageLayout';
import { ShieldCheck, Users, Globe, Heart } from 'lucide-react';

const AboutPage = () => {
  return (
    <StaticPageLayout 
      title="About Zovida" 
      subtitle="We're on a mission to make medication safety accessible to everyone, everywhere."
    >
      <div className="space-y-12">
        <section>
          <h2>Our Mission</h2>
          <p>
            At Zovida, we believe that understanding your medication shouldn't require a medical degree. 
            Millions of adverse drug events occur every year, many of which are preventable. 
            Our mission is to empower patients and families with AI-driven insights, ensuring that every 
            prescription is safe, understood, and effectively managed.
          </p>
        </section>

        <section className="grid md:grid-cols-2 gap-8 not-prose">
          <div className="p-6 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800">
            <ShieldCheck className="w-10 h-10 text-primary mb-4" />
            <h3 className="text-xl font-bold mb-2 text-slate-900 dark:text-white">Safety First</h3>
            <p className="text-slate-600 dark:text-slate-400">
              We prioritize your health by analyzing interactions across 24,000+ medications and supplements.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800">
            <Users className="w-10 h-10 text-purple-600 mb-4" />
            <h3 className="text-xl font-bold mb-2 text-slate-900 dark:text-white">Family Centric</h3>
            <p className="text-slate-600 dark:text-slate-400">
              Manage the health of your entire family, from children to elderly parents, in one secure dashboard.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800">
            <Globe className="w-10 h-10 text-green-600 mb-4" />
            <h3 className="text-xl font-bold mb-2 text-slate-900 dark:text-white">Global Reach</h3>
            <p className="text-slate-600 dark:text-slate-400">
              Accessible in multiple languages to support diverse communities worldwide.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800">
            <Heart className="w-10 h-10 text-rose-600 mb-4" />
            <h3 className="text-xl font-bold mb-2 text-slate-900 dark:text-white">Human Touch</h3>
            <p className="text-slate-600 dark:text-slate-400">
              Technology guided by medical experts to provide compassionate and accurate care.
            </p>
          </div>
        </section>

        <section>
          <h2>Our Story</h2>
          <p>
            Founded in 2024 by a team of healthcare professionals and AI engineers, Zovida was born out of a simple frustration: 
            why is it so hard to know if your medications are safe to take together?
          </p>
          <p>
            What started as a simple interaction checker has grown into a comprehensive health guardian platform. 
            Today, Zovida serves thousands of families, helping them navigate the complex world of pharmaceuticals with confidence.
          </p>
        </section>
      </div>
    </StaticPageLayout>
  );
};

export default AboutPage;
