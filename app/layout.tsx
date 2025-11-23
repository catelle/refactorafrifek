import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '@/styles/globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'Research Platform - Academic Resources Hub',
    template: '%s | Research Platform',
  },
  description: 'A comprehensive platform for academic research resources including journals, articles, blogs, and institutions.',
  keywords: ['research', 'academic', 'journals', 'articles', 'institutions', 'scholarly'],
  authors: [{ name: 'Research Platform Team' }],
  creator: 'Research Platform',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://research-platform.com',
    siteName: 'Research Platform',
    title: 'Research Platform - Academic Resources Hub',
    description: 'A comprehensive platform for academic research resources including journals, articles, blogs, and institutions.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Research Platform - Academic Resources Hub',
    description: 'A comprehensive platform for academic research resources including journals, articles, blogs, and institutions.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <header className="border-b">
          <div className="container mx-auto px-4 py-4">
            <nav className="flex items-center justify-between">
              <h1 className="text-2xl font-bold">Research Platform</h1>
              <div className="flex space-x-4">
                <a href="/" className="hover:text-primary">Home</a>
                <a href="/resources" className="hover:text-primary">Resources</a>
                <a href="/submit" className="hover:text-primary">Submit</a>
              </div>
            </nav>
          </div>
        </header>
        <main className="min-h-screen">
          {children}
        </main>
        <footer className="border-t bg-muted">
          <div className="container mx-auto px-4 py-8">
            <p className="text-center text-muted-foreground">
              © 2024 Research Platform. All rights reserved.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}