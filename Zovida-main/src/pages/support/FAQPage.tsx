import StaticPageLayout from '@/components/layouts/StaticPageLayout';
import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Link } from 'react-router-dom';

const FAQItem = ({ question, answer }: { question: string, answer: string }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-slate-200 dark:border-slate-800">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex flex-1 items-center justify-between py-4 font-medium transition-all hover:text-primary w-full text-left"
      >
        <span className="text-slate-900 dark:text-white font-semibold">{question}</span>
        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>
      <div 
        className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96 opacity-100 pb-4' : 'max-h-0 opacity-0'}`}
      >
        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
          {answer}
        </p>
      </div>
    </div>
  );
};

const FAQPage = () => {
  const faqs = [
    {
      question: "How accurate is Zovida's interaction checker?",
      answer: "Zovida uses data from trusted clinical sources like Micromedex, Cerner Multum, and the FDA. Our AI cross-references thousands of medications to provide highly accurate alerts. However, it is an informational tool and should not replace professional medical advice."
    },
    {
      question: "Is my health data private?",
      answer: "Yes, absolutely. We are HIPAA compliant and use bank-level encryption to protect your data. We never sell your personal health information to third parties."
    },
    {
      question: "Can I manage medications for my family members?",
      answer: "Yes! Zovida allows you to create profiles for family members (children, elderly parents) within your account, so you can check safety for everyone in one place."
    },
    {
      question: "Does Zovida replace my doctor?",
      answer: "No. Zovida is a decision support tool designed to help you have better conversations with your doctor or pharmacist. Always consult a healthcare professional before making changes to your medication regimen."
    },
    {
      question: "Is Zovida free to use?",
      answer: "We offer a comprehensive free tier that includes basic interaction checking and safety alerts. We also have a Premium plan for advanced features like family sharing, unlimited history, and detailed reports."
    },
    {
      question: "How do I add medications manually?",
      answer: "You can click the 'Manual Entry' or '+' button in the dashboard or navigation bar. Search for your medication name, select the dosage, and it will be added to your profile."
    }
  ];

  return (
    <StaticPageLayout 
      title="Frequently Asked Questions" 
      subtitle="Common questions about Zovida's safety platform."
    >
      <div className="not-prose max-w-3xl mx-auto space-y-2">
        {faqs.map((faq, index) => (
          <FAQItem key={index} question={faq.question} answer={faq.answer} />
        ))}
      </div>

      <div className="mt-12 text-center">
        <p>
          Still have questions? <Link to="/contact" className="text-primary font-semibold hover:underline">Contact our support team</Link>.
        </p>
      </div>
    </StaticPageLayout>
  );
};

export default FAQPage;
