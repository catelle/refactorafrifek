import type { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FirebaseService } from '@/services/firebase';
import { formatDate, truncateText } from '@/lib/utils';
import { Institution } from '@/types/resource';

export const metadata: Metadata = {
  title: 'Research Institutions',
  description: 'Browse research institutions and universities worldwide with detailed information about their research areas.',
  keywords: ['institutions', 'universities', 'research', 'academic', 'worldwide'],
};

export default async function InstitutionsPage() {
  const institutions = await FirebaseService.getResources('institution', 20) as Institution[];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-4">Research Institutions</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Explore research institutions and universities worldwide with information about their research areas and specializations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {institutions.map((institution) => (
          <Card key={institution.id} className="h-full">
            <CardHeader>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded-full">
                  Institution
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatDate(institution.createdAt)}
                </span>
              </div>
              <CardTitle className="line-clamp-2">
                <Link 
                  href={`/resources/institutions/${institution.slug}`}
                  className="hover:text-primary"
                >
                  {institution.title}
                </Link>
              </CardTitle>
              <CardDescription className="line-clamp-3">
                {truncateText(institution.description, 120)}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-sm">
                <span className="font-medium">Country:</span> {institution.country}
              </div>
              <div className="text-sm">
                <span className="font-medium">Website:</span> 
                <a 
                  href={institution.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline ml-1 break-all"
                >
                  {institution.website.replace(/^https?:\/\//, '').split('/')[0]}
                </a>
              </div>
              {institution.establishedYear && (
                <div className="text-sm">
                  <span className="font-medium">Established:</span> {institution.establishedYear}
                </div>
              )}
              <div className="text-sm">
                <span className="font-medium">Research Areas:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {institution.researchAreas.slice(0, 3).map((area, index) => (
                    <span
                      key={index}
                      className="bg-secondary text-secondary-foreground px-2 py-1 rounded text-xs"
                    >
                      {area}
                    </span>
                  ))}
                  {institution.researchAreas.length > 3 && (
                    <span className="text-xs text-muted-foreground px-2 py-1">
                      +{institution.researchAreas.length - 3} more
                    </span>
                  )}
                </div>
              </div>
              <Button asChild variant="outline" size="sm" className="w-full mt-4">
                <Link href={`/resources/institutions/${institution.slug}`}>
                  View Details
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {institutions.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No institutions found. Be the first to submit one!</p>
          <Button asChild className="mt-4">
            <Link href="/submit">Submit Institution</Link>
          </Button>
        </div>
      )}
    </div>
  );
}