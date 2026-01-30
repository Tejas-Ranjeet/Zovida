import StaticPageLayout from '@/components/layouts/StaticPageLayout';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, User, Tag, Share2 } from 'lucide-react';

const BlogPostPage = () => {
  const { id } = useParams();
  
  // Mock data - in a real app this would be fetched based on ID
  const post = {
    title: "Understanding Drug Interactions: A Guide for Families",
    author: "Dr. Sarah Chen",
    date: "Jan 20, 2026",
    category: "Safety",
    content: `
      <p>Medication interactions are a serious public health concern, yet many families remain unaware of the risks. When you take two or more medicines at the same time, the way your body processes them can change.</p>
      
      <h2>Types of Interactions</h2>
      <p>There are three main types of drug interactions that you should be aware of:</p>
      <ul>
        <li><strong>Drug-Drug Interactions:</strong> This happens when two or more prescription or over-the-counter drugs react with each other.</li>
        <li><strong>Drug-Food Interactions:</strong> Certain foods can affect how your body absorbs or metabolizes medication. For example, grapefruit juice can interact with statins.</li>
        <li><strong>Drug-Condition Interactions:</strong> This occurs when a medication worsens an existing medical condition.</li>
      </ul>

      <h2>How to Stay Safe</h2>
      <p>The best way to prevent interactions is to keep your healthcare team informed. Make sure your doctor and pharmacist know about everything you're taking, including vitamins and herbal supplements.</p>
      
      <p>Using tools like Zovida's interaction checker can also provide an extra layer of safety, giving you peace of mind before you take your next dose.</p>
    `
  };

  return (
    <StaticPageLayout showHero={false}>
      <div className="max-w-3xl mx-auto pt-8">
        <Link to="/blog" className="inline-flex items-center text-slate-500 hover:text-primary mb-8 transition-colors">
          <ArrowLeft size={16} className="mr-2" />
          Back to Blog
        </Link>

        <header className="mb-8">
          <div className="flex items-center gap-4 text-sm text-slate-500 mb-4">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 font-medium">
              <Tag size={12} />
              {post.category}
            </span>
            <span className="flex items-center gap-1">
              <Calendar size={14} />
              {post.date}
            </span>
          </div>
          
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-6 leading-tight">
            {post.title}
          </h1>

          <div className="flex items-center justify-between border-y border-slate-100 dark:border-slate-800 py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">
                <User size={20} className="text-slate-500" />
              </div>
              <div>
                <p className="font-bold text-slate-900 dark:text-white text-sm">{post.author}</p>
                <p className="text-slate-500 text-xs">Medical Reviewer</p>
              </div>
            </div>
            <button className="text-slate-500 hover:text-primary transition-colors">
              <Share2 size={20} />
            </button>
          </div>
        </header>

        <div className="prose prose-slate dark:prose-invert lg:prose-lg mx-auto">
          <div dangerouslySetInnerHTML={{ __html: post.content }} />
        </div>
        
        <div className="mt-12 p-8 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
          <h3 className="text-xl font-bold mb-2">Subscribe to our newsletter</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-6">Get the latest health insights delivered to your inbox.</p>
          <div className="flex gap-2 max-w-md mx-auto">
            <input type="email" placeholder="Enter your email" className="flex-grow px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800" />
            <button className="px-6 py-2 bg-primary text-white rounded-lg font-medium">Subscribe</button>
          </div>
        </div>
      </div>
    </StaticPageLayout>
  );
};

export default BlogPostPage;
