"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ZenodoPrimaryService } from '@/services/zenodo-primary';
import ResourceCard from '@/components/ResourceCard';
import { Search, BookOpen, FileText, Globe, Building } from 'lucide-react';

export default function HomePage() {
  const [resources, setResources] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [stats, setStats] = useState({ total: 0, journals: 0, articles: 0, blogs: 0, institutions: 0 });

  useEffect(() => {
    loadResources();
  }, []);

  const loadResources = async () => {
    try {
      const data = await ZenodoPrimaryService.getResources(undefined, 50);
      setResources(data);
      setStats({
        total: data.length,
        journals: data.filter(r => r.type === 'journal').length,
        articles: data.filter(r => r.type === 'article').length,
        blogs: data.filter(r => r.type === 'blog').length,
        institutions: data.filter(r => r.type === 'institution').length,
      });
    } catch (error) {
      console.error('Error loading resources:', error);
    }
  };

  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.title?.toLowerCase().includes(search.toLowerCase()) ||
                         resource.description?.toLowerCase().includes(search.toLowerCase());
    const matchesTab = activeTab === 'all' || resource.type === activeTab;
    return matchesSearch && matchesTab;
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-primary/10 to-background py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">AfriMvoe Research Platform</h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Discover and share African academic resources with automatic DOI assignment via Zenodo
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg">
              <Link href="/submit">Submit Resource</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="#resources">Browse Resources</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-primary mb-2">{stats.total}</div>
                <p className="text-sm text-muted-foreground">Total Resources</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-primary mb-2">{stats.journals}</div>
                <p className="text-sm text-muted-foreground">Journals</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-primary mb-2">{stats.articles}</div>
                <p className="text-sm text-muted-foreground">Articles</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-primary mb-2">{stats.blogs}</div>
                <p className="text-sm text-muted-foreground">Blogs</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-primary mb-2">{stats.institutions}</div>
                <p className="text-sm text-muted-foreground">Institutions</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Resources Section */}
      <section id="resources" className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Explore Resources</h2>
            <p className="text-muted-foreground mb-8">Search and filter through our collection of academic resources</p>
            
            {/* Search Bar */}
            <div className="max-w-md mx-auto mb-8">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search resources..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {[
                { key: 'all', label: 'All', icon: Globe },
                { key: 'journal', label: 'Journals', icon: BookOpen },
                { key: 'article', label: 'Articles', icon: FileText },
                { key: 'blog', label: 'Blogs', icon: Globe },
                { key: 'institution', label: 'Institutions', icon: Building },
              ].map(({ key, label, icon: Icon }) => (
                <Button
                  key={key}
                  variant={activeTab === key ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setActiveTab(key)}
                  className="flex items-center gap-2"
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Button>
              ))}
            </div>
          </div>

          {/* Resources Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.slice(0, 12).map((resource) => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>

          {filteredResources.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No resources found matching your criteria.</p>
              <Button asChild>
                <Link href="/submit">Submit the first resource</Link>
              </Button>
            </div>
          )}

          {filteredResources.length > 12 && (
            <div className="text-center mt-8">
              <Button asChild variant="outline">
                <Link href={`/resources${activeTab !== 'all' ? `/${activeTab}s` : ''}`}>
                  View All {filteredResources.length} Resources
                </Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Why Choose AfriMvoe?</h2>
            <p className="text-muted-foreground">Empowering African research with modern tools</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Badge className="w-8 h-8 rounded-full flex items-center justify-center">DOI</Badge>
                  Automatic DOI Assignment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Every approved resource gets a DOI via Zenodo for proper academic citation.</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5" />
                  African Focus
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Dedicated to promoting and preserving African academic contributions.</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="w-5 h-5" />
                  Easy Discovery
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Advanced search and filtering to find exactly what you need.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}