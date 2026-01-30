import StaticPageLayout from '@/components/layouts/StaticPageLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

const ContactPage = () => {
  return (
    <StaticPageLayout 
      title="Contact Us" 
      subtitle="We'd love to hear from you. Here's how you can reach us."
    >
      <div className="grid md:grid-cols-2 gap-12 not-prose">
        <div className="space-y-8">
          <div>
            <h3 className="text-2xl font-bold mb-6 text-slate-900 dark:text-white">Get in touch</h3>
            <p className="text-slate-600 dark:text-slate-400 mb-8">
              Have a question about Zovida? Need help with your account? Or just want to say hello? 
              Fill out the form and our team will get back to you within 24 hours.
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-primary/10 rounded-lg text-primary">
                <Mail size={24} />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white">Email</h4>
                <p className="text-slate-600 dark:text-slate-400">support@zovida.com</p>
                <p className="text-slate-600 dark:text-slate-400">partners@zovida.com</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-primary/10 rounded-lg text-primary">
                <Phone size={24} />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white">Phone</h4>
                <p className="text-slate-600 dark:text-slate-400">+1 (555) 123-4567</p>
                <p className="text-sm text-slate-500">Mon-Fri from 8am to 5pm PST</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-primary/10 rounded-lg text-primary">
                <MapPin size={24} />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white">Office</h4>
                <p className="text-slate-600 dark:text-slate-400">
                  123 Innovation Drive<br />
                  San Francisco, CA 94103<br />
                  United States
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium text-slate-900 dark:text-white">Name</label>
              <Input id="name" placeholder="Your name" />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-slate-900 dark:text-white">Email</label>
              <Input id="email" type="email" placeholder="you@example.com" />
            </div>

            <div className="space-y-2">
              <label htmlFor="subject" className="text-sm font-medium text-slate-900 dark:text-white">Subject</label>
              <Input id="subject" placeholder="How can we help?" />
            </div>

            <div className="space-y-2">
              <label htmlFor="message" className="text-sm font-medium text-slate-900 dark:text-white">Message</label>
              <Textarea id="message" placeholder="Tell us more about your inquiry..." className="min-h-[150px]" />
            </div>

            <Button type="submit" className="w-full">
              <Send size={18} className="mr-2" /> Send Message
            </Button>
          </form>
        </div>
      </div>
    </StaticPageLayout>
  );
};

export default ContactPage;
