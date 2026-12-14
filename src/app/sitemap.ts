import type { MetadataRoute } from 'next';
import { getAllPosts, getBlogRoute } from '@/lib/blog/content';
import { SITE_URL } from '@/lib/seo/seo';

const locales = ['en', 'pt', 'es', 'fr', 'de', 'ja', 'zh'];

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ['', '/about', '/projects', '/certifications', '/contact', '/chat'];
  const baseRoutes = routes.flatMap((route) =>
    locales.map((locale) => ({
      url: `${SITE_URL}/${locale}${route}`,
      lastModified: new Date(),
      changeFrequency: route === '' ? 'weekly' as const : 'monthly' as const,
      priority: route === '' ? 1 : 0.8,
    })),
  );
  const blogRoutes = getAllPosts().flatMap((post) => locales.map((locale) => ({
    url: `${SITE_URL}${getBlogRoute(post, locale)}`,
    lastModified: new Date(post.updated ?? post.date),
    changeFrequency: 'monthly' as const,
    priority: post.pinned ? 0.9 : 0.7,
  })));
  return [...baseRoutes, ...blogRoutes];
}
