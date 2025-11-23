import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ZenodoPrimaryService } from '@/services/zenodo-primary';
import ResourceCard from '@/components/ResourceCard';

export const metadata: Metadata = {
  title: 'Academic Journals',
  description: 'Browse academic journals with DOI assignments from Zenodo.',
  keywords: ['journals', 'academic', 'research', 'doi', 'zenodo'],
};

export default async function JournalsPage() {
  const journals = await ZenodoPrimaryService.getResources('journal', 20);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-4">Academic Journals</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Discover academic journals with DOI assignments from Zenodo.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {journals.map((journal) => (
          <ResourceCard key={journal.id} resource={journal} />
        ))}
      </div>

      {journals.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No journals found. Be the first to submit one!</p>
          <Button asChild className="mt-4">
            <Link href="/submit">Submit Journal</Link>
          </Button>
        </div>
      )}
    </div>
  );
}