import StaticPageLayout from '@/components/layouts/StaticPageLayout';
import { Cookie, Shield, Eye, Settings } from 'lucide-react';

const CookiePolicyPage = () => {
  return (
    <StaticPageLayout 
      title="Cookie Policy" 
      subtitle="How we use cookies to improve your experience."
    >
      <div className="space-y-8">
        <section>
          <p>
            This Cookie Policy explains how Zovida ("we", "us", and "our") uses cookies and similar technologies 
            to recognize you when you visit our website. It explains what these technologies are and why we use them, 
            as well as your rights to control our use of them.
          </p>
        </section>

        <section>
          <h2>What are cookies?</h2>
          <p>
            Cookies are small data files that are placed on your computer or mobile device when you visit a website. 
            Cookies are widely used by website owners in order to make their websites work, or to work more efficiently, 
            as well as to provide reporting information.
          </p>
        </section>

        <section>
          <h2>Why do we use cookies?</h2>
          <p>
            We use first-party and third-party cookies for several reasons. Some cookies are required for technical reasons 
            in order for our Website to operate, and we refer to these as "essential" or "strictly necessary" cookies. 
            Other cookies also enable us to track and target the interests of our users to enhance the experience on our Online Properties.
          </p>
          
          <div className="grid md:grid-cols-2 gap-6 not-prose mt-6">
            <div className="flex gap-4 p-4 border rounded-xl bg-slate-50 dark:bg-slate-900/50">
              <Shield className="w-6 h-6 text-primary flex-shrink-0" />
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">Essential Cookies</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Strictly necessary for the website to function (e.g., login, security).
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 border rounded-xl bg-slate-50 dark:bg-slate-900/50">
              <Settings className="w-6 h-6 text-primary flex-shrink-0" />
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">Performance Cookies</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Help us understand how visitors interact with the website.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 border rounded-xl bg-slate-50 dark:bg-slate-900/50">
              <Eye className="w-6 h-6 text-primary flex-shrink-0" />
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">Functional Cookies</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Enable enhanced functionality and personalization (e.g., language).
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 border rounded-xl bg-slate-50 dark:bg-slate-900/50">
              <Cookie className="w-6 h-6 text-primary flex-shrink-0" />
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">Targeting Cookies</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Used to make advertising messages more relevant to you.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2>How can I control cookies?</h2>
          <p>
            You have the right to decide whether to accept or reject cookies. You can exercise your cookie rights by setting 
            your preferences in the Cookie Consent Manager. The Cookie Consent Manager allows you to select which categories 
            of cookies you accept or reject. Essential cookies cannot be rejected as they are strictly necessary to provide you with services.
          </p>
          <p>
            You can also set or amend your web browser controls to accept or refuse cookies. If you choose to reject cookies, 
            you may still use our website though your access to some functionality and areas of our website may be restricted.
          </p>
        </section>

        <section>
          <h2>Updates to this policy</h2>
          <p>
            We may update this Cookie Policy from time to time in order to reflect, for example, changes to the cookies we use 
            or for other operational, legal, or regulatory reasons. Please therefore re-visit this Cookie Policy regularly to stay 
            informed about our use of cookies and related technologies.
          </p>
          <p className="text-sm text-slate-500">
            Last updated: January 24, 2026
          </p>
        </section>
      </div>
    </StaticPageLayout>
  );
};

export default CookiePolicyPage;
