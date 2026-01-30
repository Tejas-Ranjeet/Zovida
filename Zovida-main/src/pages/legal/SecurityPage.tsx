import StaticPageLayout from '@/components/layouts/StaticPageLayout';
import { Lock, Shield, Server, FileKey } from 'lucide-react';

const SecurityPage = () => {
  return (
    <StaticPageLayout 
      title="Security at Zovida" 
      subtitle="Your health data deserves the highest level of protection."
    >
      <div className="space-y-12">
        <section className="grid md:grid-cols-2 gap-8 not-prose">
          <div className="p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <Lock className="w-8 h-8 text-primary mb-4" />
            <h3 className="text-xl font-bold mb-2">Encryption Everywhere</h3>
            <p className="text-slate-600 dark:text-slate-400">
              We use AES-256 encryption for data at rest and TLS 1.3 for data in transit. Your personal health information is unreadable to unauthorized parties.
            </p>
          </div>
          <div className="p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <Shield className="w-8 h-8 text-primary mb-4" />
            <h3 className="text-xl font-bold mb-2">HIPAA Compliant</h3>
            <p className="text-slate-600 dark:text-slate-400">
              Our infrastructure and processes are designed to meet or exceed HIPAA requirements for handling Protected Health Information (PHI).
            </p>
          </div>
          <div className="p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <Server className="w-8 h-8 text-primary mb-4" />
            <h3 className="text-xl font-bold mb-2">Secure Infrastructure</h3>
            <p className="text-slate-600 dark:text-slate-400">
              Hosted on AWS with strict access controls, regular security audits, and automated threat detection systems.
            </p>
          </div>
          <div className="p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <FileKey className="w-8 h-8 text-primary mb-4" />
            <h3 className="text-xl font-bold mb-2">Access Control</h3>
            <p className="text-slate-600 dark:text-slate-400">
              We employ strict Role-Based Access Control (RBAC) and Multi-Factor Authentication (MFA) for all administrative access.
            </p>
          </div>
        </section>

        <section>
          <h2>Vulnerability Disclosure</h2>
          <p>
            If you believe you have found a security vulnerability in Zovida, please contact our security team immediately at <a href="mailto:security@zovida.com">security@zovida.com</a>. 
            We offer a bug bounty program for responsible disclosure of critical vulnerabilities.
          </p>
        </section>
      </div>
    </StaticPageLayout>
  );
};

export default SecurityPage;
