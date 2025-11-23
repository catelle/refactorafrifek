import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  ExternalLink, 
  Calendar, 
  Globe, 
  Users, 
  BookOpen, 
  Award,
  FileText,
  Mail,
  MapPin,
  Clock,
  CheckCircle,
  Share2
} from 'lucide-react';
import { FirebaseService } from '@/services/firebase';
import { Journal } from '@/types/resource';
import { formatDate, getStatusColor, createSEOTitle, generateMetaDescription } from '@/lib/utils';

interface JournalPageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: JournalPageProps): Promise<Metadata> {
  const journal = await FirebaseService.getResourceBySlug(params.slug) as Journal | null;

  if (!journal) {
    return {
      title: 'Journal Not Found',
      description: 'The requested journal could not be found.',
    };
  }

  return {
    title: createSEOTitle(journal.title),
    description: generateMetaDescription(journal.description),
    keywords: [
      journal.title,
      journal.publisher,
      journal.discipline,
      journal.country,
      'academic journal',
      'research',
      ...(journal.keywords || []),
    ],
    openGraph: {
      title: journal.title,
      description: generateMetaDescription(journal.description),
      type: 'article',
      publishedTime: journal.createdAt.toISOString(),
      modifiedTime: journal.updatedAt.toISOString(),
      authors: journal.chiefEditor ? [journal.chiefEditor] : undefined,
      tags: journal.keywords,
    },
    twitter: {
      card: 'summary_large_image',
      title: journal.title,
      description: generateMetaDescription(journal.description, 200),
    },
    alternates: {
      canonical: `/resources/journals/${journal.slug}`,
    },
  };
}

export default async function JournalPage({ params }: JournalPageProps) {
  const journal = await FirebaseService.getResourceBySlug(params.slug) as Journal | null;

  if (!journal || journal.type !== 'journal') {
    notFound();
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Periodical',
    name: journal.title,
    description: journal.description,
    publisher: {
      '@type': 'Organization',
      name: journal.publisher,
    },
    issn: journal.issn || journal.issnOnline || journal.issnPrint,
    editor: journal.chiefEditor ? {
      '@type': 'Person',
      name: journal.chiefEditor,
    } : undefined,
    about: journal.discipline,
    inLanguage: 'en',
    dateCreated: journal.createdAt.toISOString(),
    dateModified: journal.updatedAt.toISOString(),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumbs */}
        <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <Link href="/resources" className="hover:text-foreground">Resources</Link>
          <span>/</span>
          <Link href="/resources/journals" className="hover:text-foreground">Journals</Link>
          <span>/</span>
          <span className="text-foreground">{journal.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="secondary">Journal</Badge>
                      <Badge className={getStatusColor(journal.status)}>
                        {journal.status}
                      </Badge>
                      {journal.zenodoId && (
                        <Badge variant="outline" className="flex items-center gap-1">
                          <Award className="w-3 h-3" />
                          DOI Assigned
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="text-2xl lg:text-3xl mb-2">
                      {journal.title}
                    </CardTitle>
                    <CardDescription className="text-base">
                      {journal.description}
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm" className="ml-4">
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </div>
              </CardHeader>
            </Card>

            {/* Journal Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Journal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Publisher</p>
                      <p className="text-sm text-muted-foreground">{journal.publisher}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <BookOpen className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Discipline</p>
                      <p className="text-sm text-muted-foreground">{journal.discipline}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Country</p>
                      <p className="text-sm text-muted-foreground">{journal.country}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Frequency</p>
                      <p className="text-sm text-muted-foreground capitalize">{journal.frequency}</p>
                    </div>
                  </div>

                  {journal.chiefEditor && (
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Chief Editor</p>
                        <p className="text-sm text-muted-foreground">{journal.chiefEditor}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">License</p>
                      <p className="text-sm text-muted-foreground capitalize">
                        {journal.licenseType.replace('-', ' ')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* ISSN Information */}
                {(journal.issn || journal.issnOnline || journal.issnPrint) && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-medium mb-2">ISSN Information</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        {journal.issn && (
                          <div>
                            <p className="font-medium">ISSN</p>
                            <p className="text-muted-foreground font-mono">{journal.issn}</p>
                          </div>
                        )}
                        {journal.issnOnline && (
                          <div>
                            <p className="font-medium">Online ISSN</p>
                            <p className="text-muted-foreground font-mono">{journal.issnOnline}</p>
                          </div>
                        )}
                        {journal.issnPrint && (
                          <div>
                            <p className="font-medium">Print ISSN</p>
                            <p className="text-muted-foreground font-mono">{journal.issnPrint}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {/* Impact Factor */}
                {journal.impactFactor && (
                  <>
                    <Separator />
                    <div className="flex items-center gap-3">
                      <Award className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Impact Factor</p>
                        <p className="text-lg font-bold text-primary">{journal.impactFactor}</p>
                      </div>
                    </div>
                  </>
                )}

                {/* Coverage Information */}
                {(journal.coverageStartYear || journal.coverageStatus) && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-medium mb-2">Coverage Information</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        {journal.coverageStartYear && (
                          <div>
                            <p className="font-medium">Start Year</p>
                            <p className="text-muted-foreground">{journal.coverageStartYear}</p>
                          </div>
                        )}
                        <div>
                          <p className="font-medium">Status</p>
                          <Badge variant={journal.coverageStatus === 'ongoing' ? 'default' : 'secondary'}>
                            {journal.coverageStatus}
                          </Badge>
                        </div>
                        {journal.coverageEndYear && (
                          <div>
                            <p className="font-medium">End Year</p>
                            <p className="text-muted-foreground">{journal.coverageEndYear}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Keywords and Subjects */}
            {(journal.keywords?.length || journal.subjects?.length) && (
              <Card>
                <CardHeader>
                  <CardTitle>Keywords & Subjects</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {journal.keywords?.length && (
                    <div>
                      <h4 className="font-medium mb-2">Keywords</h4>
                      <div className="flex flex-wrap gap-2">
                        {journal.keywords.map((keyword, index) => (
                          <Badge key={index} variant="outline">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {journal.subjects?.length && (
                    <div>
                      <h4 className="font-medium mb-2">Subjects</h4>
                      <div className="flex flex-wrap gap-2">
                        {journal.subjects.map((subject, index) => (
                          <Badge key={index} variant="secondary">
                            {subject}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full" asChild>
                  <a href={`https://${journal.title.toLowerCase().replace(/\s+/g, '')}.com`} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Visit Journal
                  </a>
                </Button>
                
                {journal.zenodoId && (
                  <Button variant="outline" className="w-full" asChild>
                    <a href={`https://zenodo.org/record/${journal.zenodoId}`} target="_blank" rel="noopener noreferrer">
                      <Award className="w-4 h-4 mr-2" />
                      View DOI Record
                    </a>
                  </Button>
                )}
                
                <Button variant="outline" className="w-full">
                  <FileText className="w-4 h-4 mr-2" />
                  Export Citation
                </Button>
              </CardContent>
            </Card>

            {/* Metadata */}
            <Card>
              <CardHeader>
                <CardTitle>Metadata</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Added:</span>
                  <span>{formatDate(journal.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Updated:</span>
                  <span>{formatDate(journal.updatedAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Resource ID:</span>
                  <span className="font-mono text-xs">{journal.id}</span>
                </div>
                {journal.zenodoId && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Zenodo ID:</span>
                    <span className="font-mono text-xs">{journal.zenodoId}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Related Resources */}
            <Card>
              <CardHeader>
                <CardTitle>Related Resources</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">
                  Discover more resources in {journal.discipline}
                </p>
                <Button variant="outline" className="w-full" asChild>
                  <Link href={`/resources/journals?discipline=${encodeURIComponent(journal.discipline)}`}>
                    <Globe className="w-4 h-4 mr-2" />
                    Browse Similar Journals
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}