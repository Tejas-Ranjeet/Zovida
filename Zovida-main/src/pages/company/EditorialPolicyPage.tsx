import StaticPageLayout from '@/components/layouts/StaticPageLayout';
import { FileText, CheckCircle, AlertTriangle, Scale } from 'lucide-react';

const EditorialPolicyPage = () => {
  return (
    <StaticPageLayout 
      title="Editorial Policy" 
      subtitle="Our commitment to accuracy, independence, and transparency in medical information."
    >
      <div className="space-y-8">
        <section>
          <h2>Core Principles</h2>
          <p>
            At Zovida, our mission is to provide accurate, accessible, and actionable medication safety information. 
            Our editorial content is guided by the following core principles:
          </p>
          
          <div className="grid md:grid-cols-2 gap-6 not-prose mt-6">
            <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <CheckCircle className="w-8 h-8 text-green-600 mb-3" />
              <h3 className="font-bold text-lg mb-2 text-slate-900 dark:text-white">Evidence-Based</h3>
              <p className="text-slate-600 dark:text-slate-400">
                All content is sourced from reputable medical databases, peer-reviewed journals, and regulatory agencies like the FDA and EMA.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <Scale className="w-8 h-8 text-blue-600 mb-3" />
              <h3 className="font-bold text-lg mb-2 text-slate-900 dark:text-white">Unbiased & Independent</h3>
              <p className="text-slate-600 dark:text-slate-400">
                We maintain strict editorial independence. Our content is never influenced by pharmaceutical companies or advertisers.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <AlertTriangle className="w-8 h-8 text-amber-500 mb-3" />
              <h3 className="font-bold text-lg mb-2 text-slate-900 dark:text-white">Safety-Focused</h3>
              <p className="text-slate-600 dark:text-slate-400">
                We prioritize safety information, clearly highlighting warnings, contraindications, and serious interactions.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <FileText className="w-8 h-8 text-purple-600 mb-3" />
              <h3 className="font-bold text-lg mb-2 text-slate-900 dark:text-white">Clear & Accessible</h3>
              <p className="text-slate-600 dark:text-slate-400">
                We translate complex medical jargon into plain language that patients and families can understand and act upon.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2>Content Creation Process</h2>
          <ol className="list-decimal pl-6 space-y-4 marker:font-bold marker:text-primary">
            <li>
              <strong>Topic Selection:</strong> Topics are chosen based on patient needs, emerging safety alerts, and public health relevance.
            </li>
            <li>
              <strong>Research & Drafting:</strong> Content is researched and written by qualified medical writers and healthcare professionals.
            </li>
            <li>
              <strong>Medical Review:</strong> Every piece of clinical content undergoes rigorous review by our Medical Advisory Board (doctors, pharmacists) to ensure accuracy.
            </li>
            <li>
              <strong>Regular Updates:</strong> We continuously monitor medical literature and regulatory updates to keep our content current.
            </li>
          </ol>
        </section>

        <section>
          <h2>Advertising Policy</h2>
          <p>
            Zovida may display advertisements to support our operations, but we maintain a strict separation between editorial content and advertising.
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Advertisements are clearly distinguished from editorial content.</li>
            <li>Advertisers have no influence over our editorial decisions or content creation.</li>
            <li>We do not endorse any specific product, service, or treatment advertised on our platform.</li>
            <li>We refuse advertising that is false, misleading, or harmful to public health.</li>
          </ul>
        </section>

        <section>
          <h2>Corrections Policy</h2>
          <p>
            We are committed to correcting errors promptly and transparently. If you identify an error in our content, please contact us at <a href="mailto:editorial@zovida.com">editorial@zovida.com</a>. We will investigate and update the content as necessary.
          </p>
        </section>
      </div>
    </StaticPageLayout>
  );
};

export default EditorialPolicyPage;
