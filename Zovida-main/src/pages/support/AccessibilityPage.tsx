import StaticPageLayout from '@/components/layouts/StaticPageLayout';
import { Eye, Monitor, MousePointer, Volume2, Check } from 'lucide-react';

const AccessibilityPage = () => {
  return (
    <StaticPageLayout 
      title="Accessibility Statement" 
      subtitle="We are committed to making our website usable by all people, whatever their abilities or disabilities."
    >
      <div className="space-y-8">
        <section>
          <h2>Our Commitment</h2>
          <p>
            Zovida is committed to ensuring digital accessibility for people with disabilities. We are continually improving 
            the user experience for everyone and applying the relevant accessibility standards.
          </p>
        </section>

        <section>
          <h2>Conformance Status</h2>
          <p>
            The Web Content Accessibility Guidelines (WCAG) defines requirements for designers and developers to improve 
            accessibility for people with disabilities. It defines three levels of conformance: Level A, Level AA, and Level AAA. 
            Zovida is partially conformant with WCAG 2.1 level AA. Partially conformant means that some parts of the content 
            do not fully conform to the accessibility standard.
          </p>
        </section>

        <section>
          <h2>Accessibility Features</h2>
          <p>
            We have implemented the following features to ensure our site is accessible:
          </p>
          
          <div className="grid md:grid-cols-2 gap-6 not-prose mt-6">
            <div className="flex gap-4 p-4 border rounded-xl bg-slate-50 dark:bg-slate-900/50">
              <Eye className="w-6 h-6 text-primary flex-shrink-0" />
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">Visual Design</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  High contrast colors, scalable text, and support for screen magnifiers.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 border rounded-xl bg-slate-50 dark:bg-slate-900/50">
              <Monitor className="w-6 h-6 text-primary flex-shrink-0" />
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">Screen Readers</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Semantic HTML structure and ARIA labels for compatibility with screen readers.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 border rounded-xl bg-slate-50 dark:bg-slate-900/50">
              <MousePointer className="w-6 h-6 text-primary flex-shrink-0" />
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">Keyboard Navigation</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Full keyboard support for all interactive elements and menus.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 border rounded-xl bg-slate-50 dark:bg-slate-900/50">
              <Volume2 className="w-6 h-6 text-primary flex-shrink-0" />
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">Audio & Video</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Captions and transcripts provided for multimedia content.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2>Feedback</h2>
          <p>
            We welcome your feedback on the accessibility of Zovida. Please let us know if you encounter accessibility barriers on Zovida:
          </p>
          <ul className="list-none pl-0 space-y-2 mt-4">
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              <span>E-mail: <a href="mailto:accessibility@zovida.com">accessibility@zovida.com</a></span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              <span>Phone: +1 (555) 123-4567</span>
            </li>
          </ul>
          <p className="mt-4">
            We try to respond to feedback within 2 business days.
          </p>
        </section>

        <section>
          <h2>Technical Specifications</h2>
          <p>
            Accessibility of Zovida relies on the following technologies to work with the particular combination of web browser and any assistive technologies or plugins installed on your computer:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>HTML</li>
            <li>WAI-ARIA</li>
            <li>CSS</li>
            <li>JavaScript</li>
          </ul>
        </section>
      </div>
    </StaticPageLayout>
  );
};

export default AccessibilityPage;
