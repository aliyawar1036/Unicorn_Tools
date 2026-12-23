import React from 'react';
import { ArrowLeft, Clock, Zap, ArrowRight } from 'lucide-react';
import { BLOG_POSTS } from '../data/blogData';
import { AdSlot } from '../components/AdSlot';

interface BlogPostPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export const BlogPostPage: React.FC<BlogPostPageProps> = ({ slug, onNavigate }) => {
  const post = BLOG_POSTS.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Article Not Found</h1>
        <p className="text-sm text-slate-500">The requested guide does not exist or has moved.</p>
        <button
          type="button"
          onClick={() => onNavigate('/blog')}
          className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
        >
          Return to Blog
        </button>
      </div>
    );
  }

  const recommendedTool = post.slug === 'how-to-check-image-dimensions-and-file-size'
    ? { path: '/tools/image-size-checker', label: 'Open Image Size Checker' }
    : ['jpg-vs-png-vs-webp', 'how-to-convert-png-to-jpg-without-surprises'].includes(post.slug)
      ? { path: '/tools/image-converter', label: 'Open Image Converter' }
      : post.slug === 'how-to-resize-an-image-for-an-online-form'
        ? { path: '/tools/image-resizer', label: 'Open Image Resizer' }
        : ['how-to-prepare-images-for-website-uploads', 'how-to-compress-images-for-a-website'].includes(post.slug)
          ? { path: '/tools/batch-image-compressor', label: 'Open Batch Image Compressor' }
          : { path: '/tools/image-compressor', label: 'Open Image Compressor' };

  const relatedPosts = BLOG_POSTS
    .filter((candidate) => candidate.slug !== post.slug && candidate.category === post.category)
    .concat(BLOG_POSTS.filter((candidate) => candidate.slug !== post.slug && candidate.category !== post.category))
    .slice(0, 3);

  return (
    <article className="max-w-3xl mx-auto px-4 py-12 space-y-8">
      {/* Back button */}
      <div>
        <button
          type="button"
          onClick={() => onNavigate('/blog')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Guides</span>
        </button>
      </div>

      {/* Header */}
      <div className="space-y-4 border-b border-slate-200 dark:border-slate-800 pb-8">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-indigo-600 dark:text-indigo-400">
            {post.category}
          </span>
          <span>·</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {post.readTime}
          </span>
          <span>·</span>
          <span>{post.publishedDate}</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
          {post.title}
        </h1>

        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {post.description}
        </p>
      </div>

      <AdSlot placement="content-inline" />

      {/* Article introduction */}
      <div className="space-y-6 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
        {post.content.map((paragraph, idx) => (
          <p key={idx} className="leading-relaxed">
            {paragraph}
          </p>
        ))}
      </div>

      {/* Structured article sections */}
      {post.sections?.map((section) => (
        <section key={section.heading} className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {section.heading}
          </h2>
          <div className="space-y-4 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            {section.paragraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </section>
      ))}

      {/* Frequently asked questions */}
      {post.faqs && post.faqs.length > 0 && (
        <section className="space-y-5">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {post.faqs.map((faq) => (
              <div key={faq.question} className="space-y-1.5">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {faq.question}
                </h3>
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Related Image Guides</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {relatedPosts.map((related) => (
            <a key={related.slug} href={'/blog/' + related.slug} onClick={(event) => { event.preventDefault(); onNavigate('/blog/' + related.slug); }} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 transition-colors">
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{related.category}</span>
              <span className="mt-1 block text-sm font-semibold text-slate-900 dark:text-white">{related.title}</span>
            </a>
          ))}
        </div>
      </section>

      {/* Recommended Tool Callout */}
      <div className="p-6 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/80 space-y-3">
        <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-300 font-bold text-sm">
          <Zap className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>Put this guide into practice</span>
        </div>
        <p className="text-xs text-indigo-900/80 dark:text-indigo-200/80 leading-relaxed">
          Need to test these techniques? UnicornTools provides free, 100% private in-browser compression and resizing without watermarks or server uploads.
        </p>
        <button
          type="button"
          onClick={() => onNavigate(recommendedTool.path)}
          className="mt-2 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg transition-colors inline-flex items-center gap-1.5 shadow-sm"
        >
          <span>{recommendedTool.label}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <AdSlot placement="tool-bottom" />
    </article>
  );
};
