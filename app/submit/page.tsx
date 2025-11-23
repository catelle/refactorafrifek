import type { Metadata } from 'next';
import SubmitForm from '@/components/SubmitForm';

export const metadata: Metadata = {
  title: 'Submit Resource | Research Platform',
  description: 'Submit resources directly to Zenodo with automatic DOI assignment.',
  keywords: ['submit', 'zenodo', 'doi', 'academic', 'research'],
};

export default function SubmitPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-4">Submit Resource</h1>
        <p className="text-muted-foreground">
          Submit directly to Zenodo and get automatic DOI assignment.
        </p>
      </div>
      <SubmitForm />
    </div>
  );
}