import type { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FirebaseService } from '@/services/firebase';
import { formatDate, truncateText } from '@/lib/utils';
import { Article } from '@/types/resource';

export const metadata: Metadata = {
  title: 'Research Articles',
  description: 'Browse research articles with authors, abstracts, DOI information, and keywords.',
  keywords: ['articles', 'research', 'academic', 'doi', 'authors', 'abstract'],
};

export default async function ArticlesPage() {
  const articles = await FirebaseService.getResources('article', 20) as Article[];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-4">Research Articles</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Discover research articles from various disciplines with detailed author information, abstracts, and DOI links.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((article) => (
          <Card key={article.id} className="h-full">
            <CardHeader>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                  Article
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatDate(article.publishedDate)}
                </span>
              </div>
              <CardTitle className="line-clamp-2">
                <Link 
                  href={`/resources/articles/${article.slug}`}
                  className="hover:text-primary"
                >
                  {article.title}
                </Link>
              </CardTitle>
              <CardDescription className="line-clamp-3">
                {truncateText(article.abstract, 120)}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-sm">
                <span className="font-medium">Authors:</span> {article.authors.slice(0, 2).join(', ')}
                {article.authors.length > 2 && ` +${article.authors.length - 2} more`}
              </div>
              {article.journal && (
                <div className="text-sm">
                  <span className="font-medium">Journal:</span> {article.journal}
                </div>
              )}
              {article.doi && (
                <div className="text-sm">
                  <span className="font-medium">DOI:</span> 
                  <a 
                    href={`https://doi.org/${article.doi}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline ml-1"
                  >
                    {article.doi}
                  </a>
                </div>
              )}
              <div className="flex flex-wrap gap-1 mt-2">
                {article.keywords.slice(0, 3).map((keyword, index) => (
                  <span
                    key={index}
                    className="bg-secondary text-secondary-foreground px-2 py-1 rounded text-xs"
                  >
                    {keyword}
                  </span>
                ))}
                {article.keywords.length > 3 && (
                  <span className="text-xs text-muted-foreground px-2 py-1">
                    +{article.keywords.length - 3} more
                  </span>
                )}
              </div>
              <Button asChild variant="outline" size="sm" className="w-full mt-4">
                <Link href={`/resources/articles/${article.slug}`}>
                  View Details
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {articles.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No articles found. Be the first to submit one!</p>
          <Button asChild className="mt-4">
            <Link href="/submit">Submit Article</Link>
          </Button>
        </div>
      )}
    </div>
  );
}