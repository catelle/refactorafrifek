import { NextResponse } from 'next/server';
import { FirebaseService } from '@/services/firebase';

export async function GET() {
  try {
    const baseUrl = process.env.SITE_URL || 'https://research-platform.com';
    
    // Static pages
    const staticPages = [
      '',
      '/resources',
      '/resources/journals',
      '/resources/articles', 
      '/resources/blogs',
      '/resources/institutions',
      '/submit',
    ];

    // Get dynamic resource pages
    const resources = await FirebaseService.getResources(undefined, 1000);
    
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${staticPages.map(page => `
  <url>
    <loc>${baseUrl}${page}</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>${page === '' ? '1.0' : '0.8'}</priority>
  </url>`).join('')}
  ${resources.map(resource => `
  <url>
    <loc>${baseUrl}/resources/${resource.type}s/${resource.slug}</loc>
    <lastmod>${resource.updatedAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`).join('')}
</urlset>`;

    return new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml',
      },
    });
  } catch (error) {
    console.error('Sitemap generation error:', error);
    return new NextResponse('Error generating sitemap', { status: 500 });
  }
}