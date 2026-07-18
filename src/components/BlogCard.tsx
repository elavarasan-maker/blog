import { motion } from 'motion/react';
import { Clock, Tag, ArrowRight } from 'lucide-react';
import { BlogPost } from '../types.js';

interface BlogCardProps {
  post: BlogPost;
  onClick: () => void;
}

export default function BlogCard({ post, onClick }: BlogCardProps) {
  // Compute read time
  const wordCount = post.content ? post.content.split(/\s+/).length : 0;
  const readTime = Math.ceil(wordCount / 200);

  // Format Date
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <motion.article
      id={`blog-card-${post.id}`}
      layout
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className="group flex flex-col overflow-hidden rounded-xl border border-stone-200/80 bg-white shadow-xs transition-all hover:border-stone-300 hover:shadow-md cursor-pointer h-full"
    >
      {/* Cover Image */}
      <div className="relative aspect-video overflow-hidden bg-stone-100 border-b border-stone-100">
        <img
          src={post.coverImage}
          alt={post.title}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-103"
        />
        {/* Date badge */}
        <div className="absolute bottom-3 left-3 rounded-md bg-[#FDFDFB]/95 backdrop-blur-xs px-2.5 py-1 text-xs font-medium text-stone-700 shadow-xs border border-stone-200/40">
          {formatDate(post.createdAt)}
        </div>
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-5 md:p-6">
        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {post.tags.slice(0, 3).map((tag, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 rounded-md bg-stone-50 border border-stone-200/60 px-2 py-0.5 text-[10px] font-medium tracking-wide text-stone-500 uppercase"
              >
                <Tag className="h-2.5 w-2.5" />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Title */}
        <h3 className="font-serif text-xl font-bold leading-tight text-stone-900 group-hover:text-stone-800 transition-colors line-clamp-2 mb-2">
          {post.title}
        </h3>

        {/* Summary */}
        <p className="text-stone-500 text-sm leading-relaxed line-clamp-3 mb-6 flex-1">
          {post.summary}
        </p>

        {/* Footer meta */}
        <div className="flex items-center justify-between border-t border-stone-100 pt-4 mt-auto">
          {/* Author info */}
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-full bg-stone-100 overflow-hidden shrink-0 border border-stone-200">
              <img
                src={`https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&auto=format&fit=crop&q=80`}
                alt={post.authorName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <span className="text-xs font-medium text-stone-600 line-clamp-1">
              {post.authorName}
            </span>
          </div>

          {/* Read Time / Action */}
          <div className="flex items-center gap-1 text-xs text-stone-400 group-hover:text-stone-800 transition-colors">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span className="mr-2">{readTime} min read</span>
            <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>
    </motion.article>
  );
}
