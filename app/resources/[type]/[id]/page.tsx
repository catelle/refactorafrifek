import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Calendar } from 'lucide-react';
import { ZenodoPrimaryService } from '@/services/zenodo-primary';
import { formatDate } from '@/lib/utils';

interface ResourcePageProps {
  params: {
    type: string;
    id: string;
  };
}

export async function generateMetadata({ params }: ResourcePageProps): Promise<Metadata> {
  try {
    const resource = await ZenodoPrimaryService.getResource(params.id);
    return {
      title: resource.metadata?.title || 'Resource',
      description: resource.metadata?.description || 'Academic resource',
    };
  } catch {
    return { title: 'Resource Not Found' };
  }
}

export default async function ResourcePage({ params }: ResourcePageProps) {
  try {
    const resource = await ZenodoPrimaryService.getResource(params.id);
    
    if (!resource) {
      notFound();
    }

    return (
      <div className="container mx-auto px-4 py-8">
        <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <Link href="/resources" className="hover:text-foreground">Resources</Link>
          <span>/</span>
          <span className="text-foreground">{resource.metadata.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary">{params.type}</Badge>
                  <Badge variant="outline">DOI: {resource.doi}</Badge>
                </div>
                <CardTitle className="text-2xl">{resource.metadata.title}</CardTitle>
                <p className="text-muted-foreground">{resource.metadata.description}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4" />
                  <span>Published: {formatDate(new Date(resource.created))}</span>
                </div>
                
                {resource.metadata.creators && (
                  <div>
                    <h4 className="font-medium mb-2">Authors</h4>
                    <div className="flex flex-wrap gap-2">
                      {resource.metadata.creators.map((creator: any, i: number) => (
                        <Badge key={i} variant="outline">{creator.name}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {resource.metadata.keywords && (
                  <div>
                    <h4 className="font-medium mb-2">Keywords</h4>
                    <div className="flex flex-wrap gap-2">
                      {resource.metadata.keywords.map((keyword: string, i: number) => (
                        <Badge key={i} variant="secondary">{keyword}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full" asChild>
                  <a href={resource.links.self} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View on Zenodo
                  </a>
                </Button>
                {resource.files?.length > 0 && (
                  <Button variant="outline" className="w-full" asChild>
                    <a href={resource.files[0].links.self} target="_blank">
                      Download Files
                    </a>
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    notFound();
  }
}