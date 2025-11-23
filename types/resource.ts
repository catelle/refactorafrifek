export type ResourceType = 'journal' | 'article' | 'blog' | 'institution';

export type ResourceStatus = 'pending' | 'approved' | 'rejected';

export interface BaseResource {
  id: string;
  type: ResourceType;
  title: string;
  description: string;
  slug: string;
  status: ResourceStatus;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  zenodoId?: string;
  files?: ResourceFile[];
}

export interface ResourceFile {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
}

export interface Journal extends BaseResource {
  type: 'journal';
  publisher: string;
  discipline: string;
  country: string;
  impactFactor?: number;
  issn?: string;
  issnOnline?: string;
  issnPrint?: string;
  chiefEditor?: string;
  frequency: 'yearly' | 'monthly' | 'weekly' | 'daily' | 'quarterly' | 'biannual';
  licenseType: 'open-access' | 'subscription' | 'free' | 'paid' | 'cc-by' | 'cc-by-sa' | 'cc-by-nc';
  indexingDatabases?: string[];
  peerReviewType?: 'single-blind' | 'double-blind' | 'open';
  coverageStartYear?: number;
  coverageEndYear?: number;
  coverageStatus: 'ongoing' | 'stopped';
  subjects?: string[];
  keywords?: string[];
}

export interface Article extends BaseResource {
  type: 'article';
  authors: string[];
  journal?: string;
  publishedDate: Date;
  doi?: string;
  citationCount?: number;
  articleType: 'pdf' | 'word' | 'html' | 'epub';
  references?: string[];
  keywords?: string[];
}

export interface Blog extends BaseResource {
  type: 'blog';
  author: string;
  website: string;
  lastUpdated: Date;
  categories: string[];
  tags?: string[];
}

export interface Institution extends BaseResource {
  type: 'institution';
  address: string;
  country: string;
  contactEmail: string;
  contactPhone?: string;
  website: string;
  establishedYear?: number;
  researchAreas: string[];
}

export type Resource = Journal | Article | Blog | Institution;