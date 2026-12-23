import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { CookieConsent } from './components/CookieConsent';

// Pages
import { HomePage } from './pages/HomePage';
import { ToolsDirectoryPage } from './pages/ToolsDirectoryPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { FAQPage } from './pages/FAQPage';
import { BlogPage } from './pages/BlogPage';
import { BlogPostPage } from './pages/BlogPostPage';
import { BLOG_POSTS } from './data/blogData';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';
import { DisclaimerPage } from './pages/DisclaimerPage';
import { CookiePolicyPage } from './pages/CookiePolicyPage';

// Tools
import { ImageCompressor } from './components/tools/ImageCompressor';
import { ImageResizer } from './components/tools/ImageResizer';
import { ImageConverter } from './components/tools/ImageConverter';
import { ImageSizeChecker } from './components/tools/ImageSizeChecker';
import { BatchCompressor } from './components/tools/BatchCompressor';
import { SessionHistoryProvider, useSessionHistory } from './context/SessionHistoryContext';
import { SessionHistoryDrawer } from './components/SessionHistoryDrawer';

// Meta definitions for SEO per route
const PAGE_TITLES: Record<string, { title: string; desc: string }> = {
  '/': {
    title: 'Free Online Image Compressor, Resizer & Converter — UnicornTools',
    desc: 'Compress images to target KB sizes, resize pixel dimensions, convert JPG, PNG, and WebP, and inspect image details with free browser-based tools.',
  },
  '/tools': {
    title: 'All Online Image Utilities — UnicornTools',
    desc: 'Discover our free suite of browser-based utilities: image compressor, resizer, format converter, size inspector, and batch compressor.',
  },
  '/tools/image-compressor': {
    title: 'Image Compressor (Target KB, JPG/PNG/WebP) — UnicornTools',
    desc: 'Compress images to 50KB, 100KB, 200KB or custom targets directly in your browser with zero data uploads.',
  },
  '/tools/image-resizer': {
    title: 'Image Resizer (Pixel Dimensions & Aspect Ratio) — UnicornTools',
    desc: 'Resize images with aspect ratio lock and one-click standard presets for social media, YouTube, and portal forms.',
  },
  '/tools/image-converter': {
    title: 'Image Format Converter (JPG, PNG, WebP) — UnicornTools',
    desc: 'Convert images between JPG, PNG, and WebP instantly while preserving alpha transparency.',
  },
  '/tools/image-size-checker': {
    title: 'Image Size & Dimension Checker — UnicornTools',
    desc: 'Inspect exact image pixel dimensions, file weights, aspect ratio, and forecast optimization savings.',
  },
  '/tools/batch-image-compressor': {
    title: 'Batch Image Compressor (Download as ZIP) — UnicornTools',
    desc: 'Compress multiple photos in one session inside your browser. Download individually or as an organized ZIP archive.',
  },
  '/about': {
    title: 'About Us & Privacy Mission — UnicornTools',
    desc: 'Learn why UnicornTools was built with client-side architecture to provide fast, private utilities without server uploads.',
  },
  '/contact': {
    title: 'Contact Support & Feedback — UnicornTools',
    desc: 'Reach out to the UnicornTools team for feature suggestions, bug reports, and sponsorship inquiries.',
  },
  '/faq': {
    title: 'Frequently Asked Questions — UnicornTools',
    desc: 'Get answers to common questions about image compression, local security, supported formats, and troubleshooting.',
  },
  '/blog': {
    title: 'Guides & Tutorials — UnicornTools',
    desc: 'Practical guides to image compression, resizing, file formats, checking image dimensions, and preparing images for websites.'
  },
  '/privacy-policy': {
    title: 'Privacy Policy — UnicornTools',
    desc: 'Full disclosure on our client-side zero-upload architecture, cookie usage, analytics, and data rights.',
  },
  '/terms': {
    title: 'Terms of Service — UnicornTools',
    desc: 'Terms governing the use of UnicornTools free utilities, user verification responsibilities, and intellectual property.',
  },
  '/disclaimer': {
    title: 'Disclaimer — UnicornTools',
    desc: 'Important disclosures regarding image processing variability and independent verification of critical outputs.',
  },
  '/cookie-policy': {
    title: 'Cookie Policy & Consent Settings — UnicornTools',
    desc: 'Learn about essential, analytics, and advertising cookies used on UnicornTools and manage your preferences.',
  },
};

function AppContent() {
  const { history } = useSessionHistory();
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname || '/';
  });
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('unicorntools_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  // Apply dark class to <html> element
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      try {
        localStorage.setItem('unicorntools_theme', 'dark');
      } catch {
        // ignore
      }
    } else {
      root.classList.remove('dark');
      try {
        localStorage.setItem('unicorntools_theme', 'light');
      } catch {
        // ignore
      }
    }
  }, [isDark]);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Keep search metadata aligned with the URL currently rendered by the SPA.
  // The canonical is created at runtime so every route has its own self-referencing URL.
  useEffect(() => {
    const routePath = currentPath || '/';
    const pageMeta = PAGE_TITLES[routePath];
    const blogPost = routePath.startsWith('/blog/')
      ? BLOG_POSTS.find((post) => post.slug === routePath.slice('/blog/'.length))
      : undefined;
    const isKnownRoute = Boolean(pageMeta || blogPost);
    const title = blogPost
      ? `${blogPost.title} | UnicornTools`
      : pageMeta?.title || 'Page not found | UnicornTools';
    const description = blogPost?.description
      || pageMeta?.desc
      || 'The page you requested could not be found on UnicornTools.';

    document.title = title;

    const upsertMeta = (selector: string, value: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector);
      if (!element) {
        element = document.createElement('meta');
        const match = selector.match(/\[(name|property)="([^"]+)"\]/);
        if (match) element.setAttribute(match[1], match[2]);
        document.head.appendChild(element);
      }
      element.setAttribute('content', value);
    };

    upsertMeta('meta[name="description"]', description);
    upsertMeta('meta[name="robots"]', isKnownRoute ? 'index, follow, max-image-preview:large' : 'noindex, follow');

    const canonicalUrl = `${window.location.origin}${routePath === '/' ? '/' : routePath}`;
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (isKnownRoute) {
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = canonicalUrl;
    } else if (canonical) {
      canonical.remove();
    }

    upsertMeta('meta[property="og:title"]', title);
    upsertMeta('meta[property="og:description"]', description);
    upsertMeta('meta[property="og:url"]', canonicalUrl);
    upsertMeta('meta[property="og:type"]', blogPost ? 'article' : 'website');
    upsertMeta('meta[name="twitter:title"]', title);
    upsertMeta('meta[name="twitter:description"]', description);

    // Keep structured data aligned with the SPA route currently displayed.
    const schemaId = 'route-structured-data';
    let routeSchema = document.getElementById(schemaId) as HTMLScriptElement | null;
    if (!isKnownRoute) {
      routeSchema?.remove();
    } else {
      const breadcrumbItems: { name: string; url: string }[] = [
        { name: 'Home', url: window.location.origin + '/' },
      ];

      if (routePath === '/tools') {
        breadcrumbItems.push({ name: 'All Tools', url: canonicalUrl });
      } else if (routePath.startsWith('/tools/')) {
        breadcrumbItems.push({ name: 'All Tools', url: window.location.origin + '/tools' });
        breadcrumbItems.push({
          name: pageMeta?.title.replace(' — UnicornTools', '').replace(' | UnicornTools', '') || 'Image Tool',
          url: canonicalUrl,
        });
      } else if (routePath === '/blog') {
        breadcrumbItems.push({ name: 'Guides & Tutorials', url: canonicalUrl });
      } else if (blogPost) {
        breadcrumbItems.push({ name: 'Guides & Tutorials', url: window.location.origin + '/blog' });
        breadcrumbItems.push({ name: blogPost.title, url: canonicalUrl });
      } else if (routePath !== '/') {
        breadcrumbItems.push({
          name: pageMeta?.title.replace(' — UnicornTools', '').replace(' | UnicornTools', '') || 'Page',
          url: canonicalUrl,
        });
      }

      const routeStructuredData = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': window.location.origin + '/#website',
            name: 'UnicornTools',
            url: window.location.origin + '/',
          },
          {
            '@type': 'WebPage',
            '@id': canonicalUrl + '#webpage',
            url: canonicalUrl,
            name: title,
            description,
            isPartOf: { '@id': window.location.origin + '/#website' },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbItems.map((item, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: item.name,
              item: item.url,
            })),
          },
        ],
      };

      if (!routeSchema) {
        routeSchema = document.createElement('script');
        routeSchema.id = schemaId;
        routeSchema.type = 'application/ld+json';
        document.head.appendChild(routeSchema);
      }
      routeSchema.textContent = JSON.stringify(routeStructuredData);
    }
  }, [currentPath]);

  const navigate = (path: string) => {
    if (path === currentPath) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.history.pushState(null, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  // Render current view based on path
  const renderContent = () => {
    if (currentPath === '/') {
      return (
        <HomePage
          onNavigate={navigate}
          onOpenSearch={() => setIsSearchOpen(true)}
        />
      );
    }

    if (currentPath === '/tools') {
      return <ToolsDirectoryPage onNavigate={navigate} />;
    }

    if (currentPath === '/tools/image-compressor') {
      return (
        <div className="py-8 px-4 space-y-14">
          <ImageCompressor />

          <article className="max-w-4xl mx-auto space-y-10 text-slate-700 dark:text-slate-300">
            <header className="space-y-3">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Free Online Image Compressor
              </h2>
              <p className="leading-relaxed">
                Reduce the file size of JPG, PNG, and WebP images with UnicornTools. Choose a target size in KB or MB, or adjust image quality manually. Your selected image is processed in your browser, so you can optimize a file without sending it to a compression server.
              </p>
            </header>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Compress an image to 50 KB, 100 KB, 200 KB, or a custom size
              </h2>
              <p className="leading-relaxed">
                Some application forms, websites, and online services set a maximum file size for photo uploads. Use the target-size presets to create a smaller image, or enter a custom limit that matches the website’s instructions. After compression, check the displayed output size and inspect the preview before downloading.
              </p>
              <p className="leading-relaxed">
                A target is a requested file-size limit, not a promise that every image can reach that size at every quality level. Images with complex detail may need more compression, and an extremely small target can reduce clarity. If the tool reports a limitation, review the result rather than submitting an unreadable image.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                How to use the image compressor
              </h2>
              <ol className="list-decimal pl-6 space-y-2 leading-relaxed">
                <li>Select a JPG, PNG, or WebP image from your device, or drag it into the upload area.</li>
                <li>Choose a target size such as 100 KB, or switch to quality mode to adjust compression manually.</li>
                <li>Select the output format if needed, then review the before-and-after preview.</li>
                <li>Download the compressed image and confirm that its size and format meet your destination’s requirements.</li>
              </ol>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Image compression vs. image resizing
              </h2>
              <p className="leading-relaxed">
                Compression reduces the amount of data needed to store an image. Resizing changes its pixel width and height. These are different operations: a photo can have small dimensions but still have a large file size, or large dimensions and a relatively compact file.
              </p>
              <p className="leading-relaxed">
                If an upload form specifies pixel dimensions as well as a maximum file size, resize the image to the required dimensions first and then compress it. Use our <a className="text-indigo-600 dark:text-indigo-400 underline" href="/tools/image-resizer">free online image resizer</a> for dimension changes.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Which image format should you choose?
              </h2>
              <ul className="list-disc pl-6 space-y-2 leading-relaxed">
                <li><strong>JPG:</strong> commonly suitable for photographs and widely accepted by upload forms.</li>
                <li><strong>PNG:</strong> useful for graphics, sharp edges, and images that need transparency.</li>
                <li><strong>WebP:</strong> can provide compact image files, but check that the destination website supports it.</li>
              </ul>
              <p className="leading-relaxed">
                The best format depends on the image and where you plan to use it. Always follow the upload destination’s accepted file types.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Frequently asked questions
              </h2>
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Is this image compressor free?</h3>
                  <p className="leading-relaxed">Yes. You can use the browser-based compressor without creating an account or paying for a subscription.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Can I compress an image to exactly 100 KB?</h3>
                  <p className="leading-relaxed">Choose the 100 KB target preset or enter a custom target. The achievable result depends on the source image and compression limits, so check the final file size after processing. Read our <a className="text-indigo-600 dark:text-indigo-400 underline" href="/blog/how-to-compress-an-image-to-100-kb">step-by-step guide to compressing an image to 100 KB</a>.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Does compressing an image reduce its dimensions?</h3>
                  <p className="leading-relaxed">No. Compression changes file size; it does not normally change the image’s pixel dimensions. Use the image resizer when you need different width or height values.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Are my images uploaded to a server?</h3>
                  <p className="leading-relaxed">The compression operation runs locally in your browser. Your selected image is processed on your device rather than uploaded to a UnicornTools compression server.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Why does the result look less clear?</h3>
                  <p className="leading-relaxed">Smaller file sizes can require stronger compression, which may reduce detail. Compare the preview and choose a less aggressive target when image clarity is more important than file size.</p>
                </div>
              </div>
            </section>
          </article>
        </div>
      );
    }

    if (currentPath === '/tools/image-resizer') {
      return (
        <div className="py-8 px-4 space-y-14">
          <ImageResizer />

          <article className="max-w-4xl mx-auto space-y-10 text-slate-700 dark:text-slate-300">
            <header className="space-y-3">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Free Online Image Resizer
              </h2>
              <p className="leading-relaxed">
                Resize JPG, PNG, and WebP images by entering the pixel width and height you need. UnicornTools includes an aspect-ratio lock to help preserve image proportions, plus ready-made dimensions for common screen, social, and web uses. Image resizing runs locally in your browser.
              </p>
            </header>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Resize an image by pixels
              </h2>
              <p className="leading-relaxed">
                Pixel dimensions describe an image's width and height. For example, an image that is 1280 × 720 pixels is 1280 pixels wide and 720 pixels tall. Enter the dimensions required by your website, application form, or design. You can keep the original proportions with the aspect-ratio lock, or unlock it when you intentionally need custom proportions.
              </p>
              <p className="leading-relaxed">
                When the aspect ratio is locked, changing the width or height calculates the other dimension from the uploaded image's original proportions. Unlocking the ratio allows the width and height to be adjusted independently, but stretching an image to unrelated proportions can make people and objects look distorted.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Common image size presets
              </h2>
              <p className="leading-relaxed">
                Choose a preset as a starting point instead of entering both dimensions manually. Available presets include:
              </p>
              <ul className="list-disc pl-6 space-y-2 leading-relaxed">
                <li><strong>Full HD:</strong> 1920 × 1080 pixels for 16:9 desktop and web visuals.</li>
                <li><strong>HD / YouTube Thumbnail:</strong> 1280 × 720 pixels for a 16:9 thumbnail layout.</li>
                <li><strong>Web Banner / Open Graph:</strong> 1200 × 630 pixels for common link preview artwork.</li>
                <li><strong>Square / Avatar:</strong> 600 × 600 pixels for square profile images and icons.</li>
                <li><strong>Passport / ID:</strong> 600 × 600 pixels as a square starting point; always check the exact dimensions and file rules of the issuing authority.</li>
                <li><strong>Story / Reel / Mobile:</strong> 1080 × 1920 pixels for a vertical 9:16 layout.</li>
              </ul>
              <p className="leading-relaxed">
                Presets set the output dimensions; they do not guarantee that every platform or authority will accept the result. Check the destination's current requirements before uploading.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                How to resize an image online
              </h2>
              <ol className="list-decimal pl-6 space-y-2 leading-relaxed">
                <li>Upload a JPG, PNG, or WebP image from your device, or drag it into the upload area.</li>
                <li>Enter the required width and height in pixels, or choose one of the preset dimensions.</li>
                <li>Keep Maintain Aspect Ratio enabled to preserve the original proportions, or unlock it for custom proportions.</li>
                <li>Choose JPEG, WebP, or PNG as the output format and adjust the quality setting where applicable.</li>
                <li>Select Apply New Dimensions, review the resized preview and output details, then download the result.</li>
              </ol>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Image resizing and image compression are different
              </h2>
              <p className="leading-relaxed">
                Resizing changes pixel dimensions, while compression focuses on reducing the amount of data in the file. Resizing can also affect file size, but it is not the same as targeting a specific number of KB. If a website specifies both dimensions and a maximum file size, meet the pixel requirements first and then check whether further compression is needed.
              </p>
              <p className="leading-relaxed">
                To reduce an image's file size to a KB target, use the <a className="text-indigo-600 dark:text-indigo-400 underline" href="/tools/image-compressor">online image compressor</a>. For a walkthrough, see our <a className="text-indigo-600 dark:text-indigo-400 underline" href="/blog/how-to-resize-an-image-for-an-online-form">guide to resizing an image for an online form</a>.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Choose an output format
              </h2>
              <ul className="list-disc pl-6 space-y-2 leading-relaxed">
                <li><strong>JPEG:</strong> a common choice for photographs and broad compatibility.</li>
                <li><strong>PNG:</strong> useful for graphics and images that need transparency.</li>
                <li><strong>WebP:</strong> a modern format that can produce compact images; confirm that your destination supports it.</li>
              </ul>
              <p className="leading-relaxed">
                The output format and quality setting can affect the final file size and appearance. Review the preview before using the downloaded image.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Frequently asked questions
              </h2>
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Can I resize an image to an exact pixel size?</h3>
                  <p className="leading-relaxed">Yes. Enter the width and height in pixels or select a preset, then apply the new dimensions. Check the output dimensions before downloading.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">How do I resize an image without stretching it?</h3>
                  <p className="leading-relaxed">Keep Maintain Aspect Ratio enabled. The resizer calculates the other dimension based on the original image proportions when you change its width or height.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Which image formats can I resize?</h3>
                  <p className="leading-relaxed">The tool accepts JPG, PNG, and WebP images and lets you choose JPEG, PNG, or WebP for the output.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Will resizing always reduce the file size?</h3>
                  <p className="leading-relaxed">Not necessarily. The output size also depends on the image content, output format, and quality setting. Check the resulting file size after resizing.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Are my images uploaded to a server?</h3>
                  <p className="leading-relaxed">The image resizing operation runs in your browser on your device rather than sending the selected image to a UnicornTools processing server.</p>
                </div>
              </div>
            </section>
          </article>
        </div>
      );
    }

    if (currentPath === '/tools/image-converter') {
      return (
        <div className="py-8 px-4 space-y-14">
          <ImageConverter />

          <article className="max-w-4xl mx-auto space-y-10 text-slate-700 dark:text-slate-300">
            <header className="space-y-3">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Free Online Image Converter
              </h2>
              <p className="leading-relaxed">
                Convert JPG, PNG, and WebP images online with UnicornTools. Choose the output format, preview the converted image, compare its file size, and download the result. Conversion runs locally in your browser, so your selected image is not sent to a UnicornTools processing server.
              </p>
            </header>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Convert JPG, PNG, and WebP images
              </h2>
              <p className="leading-relaxed">
                Different image formats suit different uses. JPG (also called JPEG) is widely supported and commonly used for photographs. PNG supports lossless image data and transparent backgrounds, making it useful for logos and interface graphics. WebP is a modern format that supports lossy and lossless compression as well as transparency.
              </p>
              <p className="leading-relaxed">
                Upload a JPG, PNG, or WebP file, then select JPG/JPEG, PNG, or WebP as the target format. The converter creates a preview and shows the converted file size before you download it.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Which image format should you choose?
              </h2>
              <ul className="list-disc pl-6 space-y-2 leading-relaxed">
                <li><strong>JPG / JPEG:</strong> a practical choice for photographs and broad compatibility. JPEG does not support transparent pixels.</li>
                <li><strong>PNG:</strong> useful for graphics, text, logos, and images where lossless output or transparency matters.</li>
                <li><strong>WebP:</strong> useful for websites that support it and where a compact image format is desirable. Check compatibility with your destination before uploading.</li>
              </ul>
              <p className="leading-relaxed">
                There is no single best format for every image. Choose based on image content, transparency needs, file size, and the requirements of the website or app where you will use it.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                What happens to transparent backgrounds?
              </h2>
              <p className="leading-relaxed">
                PNG and WebP can preserve alpha transparency. JPEG does not support transparency, so when an image is converted to JPG/JPEG, transparent areas are flattened onto a solid white background. If you need a transparent logo or graphic, choose PNG or WebP instead.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                How to convert an image online
              </h2>
              <ol className="list-decimal pl-6 space-y-2 leading-relaxed">
                <li>Upload a JPG, PNG, or WebP image from your device, or drag the file into the upload area.</li>
                <li>Choose JPG/JPEG, PNG, or WebP under Target Format.</li>
                <li>Review the converted image preview, output format, and resulting file size.</li>
                <li>Download the converted image when the result meets your needs.</li>
              </ol>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Image conversion and image compression are different
              </h2>
              <p className="leading-relaxed">
                Converting an image changes its file format. It may also change the file size because formats encode image data differently, but conversion does not guarantee a smaller file. Compression specifically aims to reduce file size, while resizing changes pixel dimensions.
              </p>
              <p className="leading-relaxed">
                If you need to meet a maximum upload size, use the <a className="text-indigo-600 dark:text-indigo-400 underline" href="/tools/image-compressor">online image compressor</a>. If you need different width or height values, use the <a className="text-indigo-600 dark:text-indigo-400 underline" href="/tools/image-resizer">image resizer</a>.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Frequently asked questions
              </h2>
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Can I convert JPG to PNG or WebP?</h3>
                  <p className="leading-relaxed">Yes. Upload a JPG/JPEG image and select PNG or WebP as the target format.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Can I convert PNG to JPG?</h3>
                  <p className="leading-relaxed">Yes. Select JPG/JPEG as the target. Since JPEG does not support transparency, transparent areas are filled with a white background.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Will converting an image always reduce its file size?</h3>
                  <p className="leading-relaxed">No. The output size depends on the source image, selected format, and how that format encodes the image. Check the converted size shown by the tool.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Does the converter preserve image dimensions?</h3>
                  <p className="leading-relaxed">The converter changes the image format and displays the output using the source image's pixel dimensions. Use the image resizer if you need to change width or height.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Are my images uploaded to a server?</h3>
                  <p className="leading-relaxed">No. The conversion operation runs locally in your browser on your device rather than sending the selected image to a UnicornTools processing server.</p>
                </div>
              </div>
            </section>
          </article>
        </div>
      );
    }

    if (currentPath === '/tools/image-size-checker') {
      return (
        <div className="py-8 px-4 space-y-14">
          <ImageSizeChecker />

          <article className="max-w-4xl mx-auto space-y-10 text-slate-700 dark:text-slate-300">
            <header className="space-y-3">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Free Online Image Size Checker
              </h2>
              <p className="leading-relaxed">
                Check an image's file size, pixel dimensions, aspect ratio, format, and megapixels with UnicornTools. Upload a JPG, PNG, or WebP image to inspect its technical details and view possible optimization scenarios. Analysis runs in your browser, without uploading the selected image to a UnicornTools processing server.
              </p>
            </header>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                What does an image size checker measure?
              </h2>
              <p className="leading-relaxed">
                Image size can refer to several different measurements. File size describes how much storage the image uses, usually shown in KB or MB. Pixel dimensions describe its width and height, such as 1920 × 1080 pixels. Aspect ratio expresses the relationship between those dimensions, while megapixels represent the total number of pixels divided by one million.
              </p>
              <p className="leading-relaxed">
                These measurements are related but not interchangeable. Two images can have identical pixel dimensions and very different file sizes because of differences in format, image detail, and compression.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                How to check image dimensions and file size
              </h2>
              <ol className="list-decimal pl-6 space-y-2 leading-relaxed">
                <li>Choose a JPG, PNG, or WebP image from your device, or drag it into the upload area.</li>
                <li>Review the file weight, exact width and height in pixels, aspect ratio, image format, and megapixel count.</li>
                <li>Copy the metrics to your clipboard or save a technical analysis report as a TXT file.</li>
                <li>Review the estimated optimization scenarios if you want to explore ways to reduce the file size.</li>
              </ol>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Understand the image optimization estimates
              </h2>
              <p className="leading-relaxed">
                After analyzing an image, the checker displays illustrative scenarios such as converting to WebP, balanced JPEG compression, or resizing larger images to a maximum dimension of 1200 pixels before compression. The available scenarios depend on the source format and dimensions.
              </p>
              <p className="leading-relaxed">
                These figures are forecasts, not measured results or guarantees. Actual output size depends on the image, encoder, quality settings, and processing method. Use the <a className="text-indigo-600 dark:text-indigo-400 underline" href="/tools/image-compressor">image compressor</a> or <a className="text-indigo-600 dark:text-indigo-400 underline" href="/tools/image-converter">image format converter</a> to process a file and inspect its real output size.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Why image dimensions and aspect ratio matter
              </h2>
              <p className="leading-relaxed">
                Websites and online forms may specify both a maximum file size and required pixel dimensions. Aspect ratio helps describe the shape of an image: for example, 16:9 is a wide landscape shape, while 1:1 is square. Meeting a file-size limit alone does not ensure that an image has the correct dimensions or proportions.
              </p>
              <p className="leading-relaxed">
                If you need to change width or height, use the <a className="text-indigo-600 dark:text-indigo-400 underline" href="/tools/image-resizer">online image resizer</a>. Check the destination's instructions before submitting an image.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Supported image formats
              </h2>
              <p className="leading-relaxed">
                The checker accepts JPG/JPEG, PNG, and WebP images. It reads their dimensions and file metadata in the browser. The analysis report includes the filename, file size in bytes and readable units, pixel dimensions, aspect ratio, format, megapixels, and estimated optimization scenarios.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Frequently asked questions
              </h2>
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">How can I check an image's size in KB?</h3>
                  <p className="leading-relaxed">Upload the image to see its file weight in readable units and its exact byte count. The checker also reports its pixel dimensions and format.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">What is the difference between image file size and dimensions?</h3>
                  <p className="leading-relaxed">File size measures storage space, while dimensions measure width and height in pixels. Changing one does not always change the other in a predictable way.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">What does aspect ratio mean?</h3>
                  <p className="leading-relaxed">Aspect ratio is the proportional relationship between an image's width and height, commonly written as 16:9, 4:3, or 1:1.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Are the compression savings exact?</h3>
                  <p className="leading-relaxed">No. The checker provides estimates based on example optimization scenarios. Actual file size and savings can differ when you process the image.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Are my images uploaded to a server?</h3>
                  <p className="leading-relaxed">No. Image metadata inspection takes place locally in your browser on your device, rather than uploading the selected image to a UnicornTools processing server.</p>
                </div>
              </div>
            </section>
          </article>
        </div>
      );
    }

    if (currentPath === '/tools/batch-image-compressor') {
      return (
        <div className="py-8 px-4 space-y-14">
          <BatchCompressor />

          <article className="max-w-4xl mx-auto space-y-10 text-slate-700 dark:text-slate-300">
            <header className="space-y-3">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Free Online Batch Image Compressor
              </h2>
              <p className="leading-relaxed">
                Compress multiple JPG, PNG, and WebP images in one session with UnicornTools. Add several files, choose an output quality and format, and process the queue in your browser. Download completed images individually or collect them into one ZIP archive. Your selected images are processed locally rather than uploaded to a UnicornTools compression server.
              </p>
            </header>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Compress multiple images at once
              </h2>
              <p className="leading-relaxed">
                Batch compression is useful when you need to prepare a group of product photos, website assets, blog images, or personal pictures. Instead of selecting and processing each image separately, add multiple supported files to the queue and run the compression process for the batch. The tool processes queued images one by one and shows the result for each file.
              </p>
              <p className="leading-relaxed">
                You can choose a quality setting of 90%, 80%, 70%, or 50%. Higher quality settings generally retain more visual detail and may produce larger files; lower settings can reduce file size further but may introduce more visible compression. The best setting depends on the image and how it will be used, so review the output before publishing or sharing it.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Choose JPEG or WebP output
              </h2>
              <p className="leading-relaxed">
                The batch tool accepts JPG/JPEG, PNG, and WebP source images. You can select JPEG or WebP as the output format for the batch. JPEG is widely supported and often suitable for photographs. WebP can provide efficient compression for websites, but check that the platform or application where you plan to use the images accepts WebP.
              </p>
              <p className="leading-relaxed">
                PNG files can contain transparency. JPEG does not support transparent pixels, so converting a transparent image to JPEG can replace transparent areas with a solid background. Check the downloaded result if transparency or exact appearance matters.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                How to compress images in a batch
              </h2>
              <ol className="list-decimal pl-6 space-y-2 leading-relaxed">
                <li>Select or drag multiple JPG, PNG, or WebP images into the upload area.</li>
                <li>Choose the output quality that balances file size and visual detail for your needs.</li>
                <li>Select JPEG or WebP as the output format.</li>
                <li>Start batch compression and review the status and resulting size shown for each image.</li>
                <li>Download individual results or use the ZIP option to save all successfully processed images together.</li>
              </ol>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Download compressed images individually or as a ZIP
              </h2>
              <p className="leading-relaxed">
                When processing finishes, each successful item has its own download option. You can also create a ZIP archive containing the completed outputs, which is convenient when moving a group of optimized images to another folder or project. Files that fail to process are not included in the completed ZIP; review any displayed error and try that image again if needed.
              </p>
              <p className="leading-relaxed">
                The batch summary compares the total original file size with the resulting sizes for the queued items. Actual savings vary by image content, source format, quality setting, and output format. Compression does not guarantee a smaller file for every individual image.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Batch compression, resizing, and format conversion
              </h2>
              <p className="leading-relaxed">
                Batch compression focuses on reducing the file size of several images in one workflow. It is different from resizing, which changes pixel width and height, and format conversion, which changes how an image is encoded. If a website specifies exact dimensions, use the <a className="text-indigo-600 dark:text-indigo-400 underline" href="/tools/image-resizer">online image resizer</a>. To convert one image between supported formats, use the <a className="text-indigo-600 dark:text-indigo-400 underline" href="/tools/image-converter">image format converter</a>. For a single image with a specific KB target, try the <a className="text-indigo-600 dark:text-indigo-400 underline" href="/tools/image-compressor">image compressor</a>.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Frequently asked questions
              </h2>
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Which image formats can I upload?</h3>
                  <p className="leading-relaxed">The batch compressor accepts JPG/JPEG, PNG, and WebP images. You can choose JPEG or WebP for the processed output.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Can I download all compressed images together?</h3>
                  <p className="leading-relaxed">Yes. After at least one image has been processed successfully, use the ZIP download option to package the completed outputs into one archive. You can also download each result separately.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Does batch compression preserve the original image dimensions?</h3>
                  <p className="leading-relaxed">The batch workflow is for compression and output-format selection, not setting custom pixel dimensions. Use the image resizer if you need to change width or height.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Will every image become smaller?</h3>
                  <p className="leading-relaxed">Not necessarily. Results depend on the source file, image content, selected quality, and output format. Compare the displayed output size with the original before using the result.</p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Are my images uploaded to a server?</h3>
                  <p className="leading-relaxed">The compression operation runs locally in your browser on your device. The selected images are not sent to a UnicornTools compression server for processing.</p>
                </div>
              </div>
            </section>
          </article>
        </div>
      );
    }

    if (currentPath === '/about') {
      return <AboutPage onNavigate={navigate} />;
    }

    if (currentPath === '/contact') {
      return <ContactPage />;
    }

    if (currentPath === '/faq') {
      return <FAQPage />;
    }

    if (currentPath === '/blog') {
      return <BlogPage onNavigate={navigate} />;
    }

    if (currentPath.startsWith('/blog/')) {
      const slug = currentPath.replace('/blog/', '');
      return <BlogPostPage slug={slug} onNavigate={navigate} />;
    }

    if (currentPath === '/privacy-policy') {
      return <PrivacyPolicyPage />;
    }

    if (currentPath === '/terms') {
      return <TermsPage />;
    }

    if (currentPath === '/disclaimer') {
      return <DisclaimerPage />;
    }

    if (currentPath === '/cookie-policy') {
      return <CookiePolicyPage />;
    }

    // 404 Fallback
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white">
          Page Not Found (404)
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          The requested page <code className="font-mono text-indigo-600 dark:text-indigo-400">{currentPath}</code> does not exist.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-6 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl transition-all shadow-sm"
        >
          Return to Homepage
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 dark:bg-[#0A0A0A] dark:text-slate-100 transition-colors duration-200">
      {/* Top Header */}
      <Header
        currentPath={currentPath}
        onNavigate={navigate}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        historyCount={history.length}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto">
        {renderContent()}
      </main>

      {/* Global Footer */}
      <Footer onNavigate={navigate} />

      {/* Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onNavigate={navigate}
      />

      {/* Session History Drawer */}
      <SessionHistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onNavigateToTool={navigate}
      />

      {/* Cookie Consent Banner & Settings Modal */}
      <CookieConsent />
    </div>
  );
}

export default function App() {
  return (
    <SessionHistoryProvider>
      <AppContent />
    </SessionHistoryProvider>
  );
}
