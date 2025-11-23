# Research Resources Platform

A comprehensive Next.js + TypeScript web application for academic research resources, similar to Scopus. Users can submit and discover journals, articles, blogs, and institutions with Firebase backend and optional Zenodo integration.

## Features

- **Dynamic Resource Submission**: Submit journals, articles, blogs, and institutions via dynamic forms
- **Firebase Integration**: Authentication, Firestore database, and file storage
- **Zenodo Integration**: Optional upload to Zenodo for DOI assignment
- **SEO Optimized**: Server-side rendering with dynamic metadata
- **Responsive Design**: Built with shadcn/ui and TailwindCSS
- **Type Safety**: Full TypeScript implementation with Zod validation

## Tech Stack

- **Framework**: Next.js 14+ with App Router
- **Language**: TypeScript
- **UI Components**: shadcn/ui
- **Styling**: TailwindCSS
- **Database**: Firebase Firestore
- **Storage**: Firebase Storage
- **Authentication**: Firebase Auth
- **Forms**: React Hook Form with Zod validation
- **External API**: Zenodo API integration

## Project Structure

```
├── app/                    # Next.js app router pages
│   ├── layout.tsx         # Root layout with SEO
│   ├── page.tsx           # Homepage
│   ├── submit/            # Resource submission
│   └── resources/         # Resource browsing
├── components/            # Reusable UI components
│   ├── ui/               # shadcn/ui components
│   └── forms/            # Dynamic form components
├── lib/                  # Utility functions
├── types/                # TypeScript type definitions
├── hooks/                # Custom React hooks
├── services/             # API services (Firebase, Zenodo)
├── config/               # Configuration files
└── styles/               # Global CSS and Tailwind
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- Firebase project with Firestore and Storage enabled
- Zenodo account and access token (optional)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd research-platform
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Fill in your Firebase and Zenodo credentials in `.env.local`.

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Firebase Setup

1. Create a new Firebase project
2. Enable Firestore Database
3. Enable Storage
4. Enable Authentication (Email/Password)
5. Add your web app and copy the config to `.env.local`

### Zenodo Setup (Optional)

1. Create a Zenodo account
2. Generate an access token
3. Add the token to `.env.local`

## Usage

### Submitting Resources

1. Navigate to `/submit`
2. Select resource type (Journal, Article, Blog, Institution)
3. Fill in the dynamic form fields
4. Upload files (optional)
5. Submit for review

### Browsing Resources

- `/resources` - All resources
- `/resources/journals` - Academic journals
- `/resources/articles` - Research articles
- `/resources/blogs` - Academic blogs
- `/resources/institutions` - Research institutions

### Individual Resource Pages

Each resource has a dedicated SEO-friendly page:
- `/resources/journals/[slug]`
- `/resources/articles/[slug]`
- `/resources/blogs/[slug]`
- `/resources/institutions/[slug]`

## API Integration

### Firebase Services

- **FirebaseService**: CRUD operations for resources
- **File uploads**: Automatic file handling with Firebase Storage
- **Authentication**: User management and session handling

### Zenodo Integration

- **Automatic submission**: Resources can be automatically submitted to Zenodo
- **DOI assignment**: Get DOI for submitted resources
- **Metadata mapping**: Automatic conversion from resource data to Zenodo format

## SEO Features

- **Dynamic metadata**: Title, description, keywords for each page
- **Open Graph tags**: Social media sharing optimization
- **Sitemap generation**: Automatic sitemap.xml creation
- **Structured data**: Schema.org markup for better search visibility
- **Friendly URLs**: SEO-optimized slugs for all resources

## Development

### Adding New Resource Types

1. Update `ResourceType` in `types/resource.ts`
2. Add validation schema in `lib/validations.ts`
3. Update form fields in `components/forms/ResourceForm.tsx`
4. Add Zenodo mapping in `services/zenodo.ts`

### Customizing UI

The project uses shadcn/ui components. To add new components:

```bash
npx shadcn-ui@latest add [component-name]
```

### Database Schema

Resources are stored in Firestore with the following structure:

```typescript
{
  id: string;
  type: 'journal' | 'article' | 'blog' | 'institution';
  title: string;
  description: string;
  slug: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  zenodoId?: string;
  files?: ResourceFile[];
  // Type-specific fields...
}
```

## Deployment

### Build for Production

```bash
npm run build
npm start
```

### Environment Variables

Ensure all production environment variables are set:

- Firebase configuration
- Zenodo access token
- Site URL for sitemap generation

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please open an issue in the GitHub repository.