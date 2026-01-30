import StaticPageLayout from '@/components/layouts/StaticPageLayout';
import { Construction } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const ComingSoonPage = ({ title }: { title: string }) => {
  const navigate = useNavigate();
  
  return (
    <StaticPageLayout title={title}>
      <div className="flex flex-col items-center justify-center text-center py-12 space-y-6">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary">
          <Construction size={40} />
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-2">Under Construction</h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            We're currently working hard to bring you this page. Please check back soon!
          </p>
        </div>
        <Button onClick={() => navigate('/')}>Return Home</Button>
      </div>
    </StaticPageLayout>
  );
};

export default ComingSoonPage;
