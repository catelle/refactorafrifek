import type { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FirebaseService } from '@/services/firebase';
import { formatDate, truncateText } from '@/lib/utils';
import { Blog } from '@/types/resource';

export const metadata: Metadata = {
  title: 'Academic Blogs',
  description: 'Browse academic and research blogs from experts in various fields.',
  keywords: ['blogs', 'academic', 'research', 'experts', 'insights'],
};

export default async function BlogsPage() {
  const blogs = await FirebaseService.getResources('blog', 20) as Blog[];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-4">Academic Blogs</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Discover insights from academic and research blogs written by experts across various disciplines.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogs.map((blog) => (
          <Card key={blog.id} className="h-full">
            <CardHeader>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                  Blog
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatDate(blog.publishedDate)}
                </span>
              </div>
              <CardTitle className="line-clamp-2">
                <Link 
                  href={`/resources/blogs/${blog.slug}`}
                  className="hover:text-primary"
                >
                  {blog.title}
                </Link>
              </CardTitle>
              <CardDescription className="line-clamp-3">
                {truncateText(blog.description, 120)}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-sm">
                <span className="font-medium">Author:</span> {blog.author}
              </div>
              <div className="text-sm">
                <span className="font-medium">URL:</span> 
                <a 
                  href={blog.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline ml-1 break-all"
                >
                  {blog.url.length > 30 ? `${blog.url.substring(0, 30)}...` : blog.url}
                </a>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {blog.tags.slice(0, 3).map((tag, index) => (
                  <span
                    key={index}
                    className="bg-secondary text-secondary-foreground px-2 py-1 rounded text-xs"
                  >
                    {tag}
                  </span>
                ))}
                {blog.tags.length > 3 && (
                  <span className="text-xs text-muted-foreground px-2 py-1">
                    +{blog.tags.length - 3} more
                  </span>
                )}
              </div>
              <Button asChild variant="outline" size="sm" className="w-full mt-4">
                <Link href={`/resources/blogs/${blog.slug}`}>
                  View Details
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {blogs.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No blogs found. Be the first to submit one!</p>
          <Button asChild className="mt-4">
            <Link href="/submit">Submit Blog</Link>
          </Button>
        </div>
      )}
    </div>
  );
}