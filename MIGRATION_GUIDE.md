# Migration Guide: Afrifek to Research Platform

This guide will help you migrate from the current afrifek codebase to the new comprehensive research platform structure.

## Overview

The refactored platform provides:
- ✅ Better TypeScript type safety with comprehensive interfaces
- ✅ Modern UI with shadcn/ui components
- ✅ Zenodo integration for DOI assignment
- ✅ Improved SEO with dynamic metadata
- ✅ Comprehensive validation with Zod schemas
- ✅ Better project structure and organization
- ✅ Enhanced Firebase service layer
- ✅ Professional form handling with react-hook-form

## Migration Steps

### 1. Environment Setup

1. **Copy environment variables:**
   ```bash
   cp .env.example .env.local
   ```

2. **Update Firebase configuration:**
   - Copy your Firebase config from the old `src/lib/firebase.ts`
   - Update the new `.env.local` with your Firebase credentials

3. **Add Zenodo configuration (optional):**
   - Get Zenodo access token from https://zenodo.org/account/settings/applications/tokens/new/
   - Add to `.env.local`

### 2. Install Dependencies

```bash
npm install
```

### 3. Initialize shadcn/ui Components

```bash
npx shadcn-ui@latest init
npx shadcn-ui@latest add button card input textarea select label badge progress alert tabs separator skeleton
```

### 4. Data Migration

#### 4.1 Update Firestore Structure

The new structure uses more comprehensive resource types. Run this migration script:

```javascript
// migration-script.js
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from './lib/firebase';

async function migrateResources() {
  const resourcesRef = collection(db, 'resources');
  const snapshot = await getDocs(resourcesRef);
  
  for (const docSnapshot of snapshot.docs) {
    const data = docSnapshot.data();
    const updates = {
      // Add missing fields with defaults
      slug: generateSlug(data.name || data.title),
      status: data.status || 'approved',
      createdAt: data.createdAt || new Date(),
      updatedAt: new Date(),
      // Rename fields for consistency
      title: data.name || data.title,
    };
    
    // Remove old fields
    delete updates.name;
    
    await updateDoc(doc(db, 'resources', docSnapshot.id), updates);
  }
}
```

#### 4.2 Update Resource Types

Map your existing resource types to the new structure:

```javascript
// Type mapping
const typeMapping = {
  'journal' => 'journal',
  'article' => 'article', 
  'academy' => 'institution',
  'blog' => 'blog'
};
```

### 5. Component Migration

#### 5.1 Replace Custom Components

| Old Component | New Component | Notes |
|---------------|---------------|-------|
| `ResourceForm.tsx` | `components/forms/ResourceForm.tsx` | Uses shadcn/ui + react-hook-form |
| `ResourceList.tsx` | `app/resources/page.tsx` | Server component with better SEO |
| Custom modals | shadcn/ui Dialog | More accessible and consistent |
| Custom buttons | shadcn/ui Button | Better styling and variants |

#### 5.2 Update Imports

Replace custom component imports:

```typescript
// Old
import { Button } from '@/components/Button';

// New  
import { Button } from '@/components/ui/button';
```

### 6. API Routes Migration

#### 6.1 Update Firebase Service Calls

Replace direct Firebase calls with the service layer:

```typescript
// Old
import { collection, addDoc } from 'firebase/firestore';
await addDoc(collection(db, 'resources'), data);

// New
import { FirebaseService } from '@/services/firebase';
await FirebaseService.createResource(data);
```

#### 6.2 Add Zenodo Integration

For approved resources, optionally submit to Zenodo:

```typescript
import { ZenodoService } from '@/services/zenodo';

if (ZenodoService.isConfigured()) {
  const { doi } = await ZenodoService.submitResource(resource);
  await FirebaseService.updateResource(resource.id, { zenodoId: doi });
}
```

### 7. SEO Improvements

#### 7.1 Add Dynamic Metadata

Each page now has proper SEO:

```typescript
// app/resources/journals/[slug]/page.tsx
export async function generateMetadata({ params }): Promise<Metadata> {
  const journal = await FirebaseService.getResourceBySlug(params.slug);
  return {
    title: createSEOTitle(journal.title),
    description: generateMetaDescription(journal.description),
    // ... more SEO fields
  };
}
```

#### 7.2 Add Structured Data

Resources now include JSON-LD structured data for better search visibility.

### 8. Form Validation

#### 8.1 Replace Manual Validation

```typescript
// Old - Manual validation
if (!formData.title || !formData.description) {
  setError('Required fields missing');
}

// New - Zod validation
const result = resourceSchema.safeParse(formData);
if (!result.success) {
  // Automatic error handling
}
```

### 9. Testing Migration

#### 9.1 Test Core Functionality

1. **Resource Submission:**
   - Test all resource types (journal, article, blog, institution)
   - Verify file uploads work
   - Check validation messages

2. **Resource Display:**
   - Test individual resource pages
   - Verify SEO metadata
   - Check responsive design

3. **Search and Filtering:**
   - Test search functionality
   - Verify filters work correctly
   - Check pagination

#### 9.2 Test Zenodo Integration

If configured:
1. Submit a test resource
2. Verify DOI assignment
3. Check Zenodo record creation

### 10. Deployment

#### 10.1 Environment Variables

Ensure all production environment variables are set:
- Firebase configuration
- Zenodo access token (if using)
- Site URL for sitemap generation

#### 10.2 Build and Deploy

```bash
npm run build
npm start
```

## Key Differences

### Architecture Changes

1. **Service Layer:** All Firebase operations now go through `FirebaseService`
2. **Type Safety:** Comprehensive TypeScript interfaces for all resources
3. **Validation:** Zod schemas for runtime validation
4. **SEO:** Dynamic metadata generation for all pages
5. **UI Components:** Professional shadcn/ui components

### New Features

1. **Zenodo Integration:** Automatic DOI assignment for approved resources
2. **Enhanced Forms:** Better UX with react-hook-form and validation
3. **SEO Optimization:** Structured data, meta tags, sitemaps
4. **File Management:** Improved file upload and storage
5. **Admin Features:** Better resource management interface

### Performance Improvements

1. **Server Components:** Better performance with Next.js 14 App Router
2. **Caching:** Improved caching strategies
3. **Image Optimization:** Next.js Image component usage
4. **Bundle Size:** Optimized dependencies and code splitting

## Troubleshooting

### Common Issues

1. **Firebase Connection:**
   - Verify environment variables
   - Check Firebase project settings
   - Ensure Firestore rules allow read/write

2. **Zenodo Integration:**
   - Verify access token is valid
   - Check sandbox vs production environment
   - Ensure proper metadata mapping

3. **Type Errors:**
   - Run `npm run type-check`
   - Update imports to use new interfaces
   - Check Zod schema compatibility

### Getting Help

- Check the [GitHub Issues](https://github.com/your-org/research-platform/issues)
- Review the [Documentation](./README.md)
- Contact support at support@research-platform.org

## Next Steps

After migration:

1. **Customize Branding:** Update colors, logos, and styling
2. **Configure Analytics:** Add Google Analytics or similar
3. **Set Up Monitoring:** Add error tracking and performance monitoring
4. **User Training:** Train administrators on new features
5. **Content Migration:** Migrate existing content and verify data integrity

## Rollback Plan

If issues arise:

1. Keep the old codebase as backup
2. Database changes are backward compatible
3. Environment variables can be reverted
4. DNS can be switched back if needed

The migration provides significant improvements in maintainability, user experience, and SEO while preserving all existing functionality.