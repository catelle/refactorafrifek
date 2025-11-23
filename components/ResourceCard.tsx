import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDate, truncateText } from '@/lib/utils';

interface ResourceCardProps {
  resource: {
    id: string;
    title: string;
    description: string;
    type: string;
    created: string;
    doi?: string;
    [key: string]: any;
  };
}

export default function ResourceCard({ resource }: ResourceCardProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <Badge variant="secondary">{resource.type}</Badge>
          <span className="text-xs text-muted-foreground">
            {formatDate(new Date(resource.created))}
          </span>
        </div>
        <CardTitle className="line-clamp-2">
          <Link 
            href={`/resources/${resource.type}/${resource.id}`}
            className="hover:text-primary"
          >
            {resource.title}
          </Link>
        </CardTitle>
        <CardDescription className="line-clamp-3">
          {truncateText(resource.description, 120)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {resource.doi && (
          <div className="text-sm mb-2">
            <span className="font-medium">DOI:</span> {resource.doi}
          </div>
        )}
        <Button asChild variant="outline" size="sm" className="w-full">
          <Link href={`/resources/${resource.type}/${resource.id}`}>
            View Details
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}