import { Link } from 'react-router-dom';
import ZovidaLogo from '@/components/ZovidaLogo';
import { Mail, Facebook, Twitter, Instagram, Youtube, ShieldCheck, Lock, Users } from 'lucide-react';
import { toast } from 'sonner';

const Footer = () => {
  return (
    <footer className="relative z-50 pt-16 pb-8 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400">
      <div className="container px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          {/* Brand Column */}
          <div className="lg:col-span-1 space-y-6">
            <div className="flex items-center gap-2">
              <ZovidaLogo size="sm" showText={false} />
              <Link to="/" className="text-xl font-black tracking-tighter text-slate-900 dark:text-white cursor-pointer">
                Zovida<span className="text-primary">.</span>
              </Link>
            </div>
            <div className="flex gap-4">
              <a href="mailto:contact@zovida.com" className="hover:text-primary transition-colors"><Mail size={20} /></a>
              <a href="#" className="hover:text-primary transition-colors"><Facebook size={20} /></a>
              <a href="#" className="hover:text-primary transition-colors"><Twitter size={20} /></a>
              <a href="#" className="hover:text-primary transition-colors"><Instagram size={20} /></a>
              <a href="#" className="hover:text-primary transition-colors"><Youtube size={20} /></a>
            </div>
          </div>

          {/* Links Columns */}
          <div>
            <h4 className="font-bold text-slate-900 dark:text-white mb-4">About</h4>
            <ul className="space-y-3 text-sm">
              <li><a href="/about" className="hover:underline hover:text-primary">About Zovida</a></li>
              <li><a href="/experts" className="hover:underline hover:text-primary">Medical Experts</a></li>
              <li><a href="/editorial-policy" className="hover:underline hover:text-primary">Editorial Policy</a></li>
              <li><a href="/blog" className="hover:underline hover:text-primary">Zovida Blog</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 dark:text-white mb-4">Terms & Privacy</h4>
            <ul className="space-y-3 text-sm">
              <li><a href="/terms" className="hover:underline hover:text-primary">Terms of Use</a></li>
              <li><a href="/privacy" className="hover:underline hover:text-primary">Privacy Policy</a></li>
              <li><a href="/cookie-policy" className="hover:underline hover:text-primary">Cookie Policy</a></li>
              <li><a href="/security" className="hover:underline hover:text-primary">Security</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 dark:text-white mb-4">Support</h4>
            <ul className="space-y-3 text-sm">
              <li><a href="/help" className="hover:underline hover:text-primary">Help Center</a></li>
              <li><a href="/faq" className="hover:underline hover:text-primary">FAQs</a></li>
              <li><a href="/contact" className="hover:underline hover:text-primary">Contact Us</a></li>
              <li><a href="/accessibility" className="hover:underline hover:text-primary">Accessibility</a></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-1">
            <div className="space-y-4">
              <p className="text-sm leading-relaxed">
                <button onClick={(e) => { e.preventDefault(); toast.info("Newsletter subscription coming soon!"); }} className="underline font-semibold hover:text-primary text-left">Subscribe to our newsletter</button> for the latest medication safety updates, new interaction alerts, and health tips.
              </p>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-8 mb-8">
          <p className="text-sm text-slate-500 leading-relaxed mb-4">
            <strong className="text-slate-700 dark:text-slate-300">Zovida.com</strong> provides accurate and independent information on more than 24,000 prescription drugs, over-the-counter medicines and natural products. This material is provided for educational purposes only and is not intended for medical advice, diagnosis or treatment. Data sources include Micromedex (updated Jan 6, 2026), Cerner Multum™ (updated Jan 18, 2026), ASHP (updated Jan 12, 2026) and others.
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-8 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap gap-4 opacity-70 grayscale hover:grayscale-0 transition-all">
            {/* Mock Trust Badges using text/icons since we don't have images */}
            <div className="flex items-center gap-1 border border-slate-200 rounded px-2 py-1 bg-white">
              <ShieldCheck size={16} className="text-green-600" />
              <span className="text-xs font-bold text-slate-700">HIPAA Compliant</span>
            </div>
            <div className="flex items-center gap-1 border border-slate-200 rounded px-2 py-1 bg-white">
              <Lock size={16} className="text-blue-600" />
              <span className="text-xs font-bold text-slate-700">SSL Secure</span>
            </div>
            <div className="flex items-center gap-1 border border-slate-200 rounded px-2 py-1 bg-white">
              <Users size={16} className="text-purple-600" />
              <span className="text-xs font-bold text-slate-700">GDPR Ready</span>
            </div>
          </div>
          
          <p className="text-xs text-slate-400">
            Copyright © 2026 Zovida Healthcare AI. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
