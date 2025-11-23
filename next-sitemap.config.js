/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.SITE_URL || 'https://research-platform.com',
  generateRobotsTxt: true,
  sitemapSize: 7000,
  changefreq: 'daily',
  priority: 0.7,
  exclude: ['/admin/*', '/api/*'],
  additionalPaths: async (config) => {
    const result = [];
    
    // Add dynamic resource paths
    // This would typically fetch from your database
    const resourceTypes = ['journals', 'articles', 'blogs', 'institutions'];
    
    resourceTypes.forEach(type => {
      result.push({
        loc: `/resources/${type}`,
        changefreq: 'daily',
        priority: 0.8,
        lastmod: new Date().toISOString(),
      });
    });
    
    return result;
  },
  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        allow: '/',
      },
      {
        userAgent: '*',
        disallow: ['/admin', '/api'],
      },
    ],
    additionalSitemaps: [
      'https://research-platform.com/sitemap.xml',
    ],
  },
};