import StaticPageLayout from '@/components/layouts/StaticPageLayout';
import { Calendar, User, ArrowRight, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';

const BlogPage = () => {
  const posts = [
    {
      id: 1,
      title: "Understanding Drug Interactions: A Guide for Families",
      excerpt: "Why mixing certain medications with common foods or supplements can be dangerous, and how to stay safe.",
      author: "Dr. Sarah Chen",
      date: "Jan 20, 2026",
      category: "Safety",
      image: "bg-blue-100 dark:bg-blue-900/30"
    },
    {
      id: 2,
      title: "The Rise of AI in Personal Healthcare",
      excerpt: "How artificial intelligence is helping patients manage chronic conditions and avoid adverse events.",
      author: "James Wilson",
      date: "Jan 18, 2026",
      category: "Technology",
      image: "bg-purple-100 dark:bg-purple-900/30"
    },
    {
      id: 3,
      title: "5 Common Supplements That Interact with Prescriptions",
      excerpt: "You might be surprised to learn that natural doesn't always mean neutral. Here are top 5 interactions to watch.",
      author: "Maria Garcia, PharmD",
      date: "Jan 15, 2026",
      category: "Wellness",
      image: "bg-green-100 dark:bg-green-900/30"
    },
    {
      id: 4,
      title: "Managing Medication for Elderly Parents",
      excerpt: "Tips and tools for caregivers to ensure adherence and safety for aging loved ones with complex regimens.",
      author: "Dr. Robert Taylor",
      date: "Jan 10, 2026",
      category: "Caregiving",
      image: "bg-rose-100 dark:bg-rose-900/30"
    }
  ];

  return (
    <StaticPageLayout 
      title="Zovida Blog" 
      subtitle="Latest insights on medication safety, digital health, and family wellness."
    >
      <div className="space-y-12">
        <div className="grid md:grid-cols-2 gap-8 not-prose">
          {posts.map((post) => (
            <article key={post.id} className="group flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:shadow-lg transition-shadow">
              <div className={`h-48 ${post.image} w-full flex items-center justify-center`}>
                {/* Placeholder for real images */}
                <span className="text-slate-400 font-medium">Article Image</span>
              </div>
              <div className="p-6 flex flex-col flex-grow">
                <div className="flex items-center gap-2 mb-3">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                    <Tag size={12} />
                    {post.category}
                  </span>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Calendar size={12} />
                    {post.date}
                  </span>
                </div>
                <h3 className="text-xl font-bold mb-2 text-slate-900 dark:text-white group-hover:text-primary transition-colors">
                  <Link to={`/blog/${post.id}`}>{post.title}</Link>
                </h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm mb-4 flex-grow">
                  {post.excerpt}
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <User size={14} />
                    <span>{post.author}</span>
                  </div>
                  <Link to={`/blog/${post.id}`} className="text-primary font-medium text-sm flex items-center gap-1 hover:underline">
                    Read more <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="text-center pt-8">
          <p className="text-slate-500 mb-4">Looking for more?</p>
          <button className="px-6 py-2 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-full font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
            Load Older Posts
          </button>
        </div>
      </div>
    </StaticPageLayout>
  );
};

export default BlogPage;
