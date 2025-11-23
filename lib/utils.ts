import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .trim()
    .substring(0, 100); // Limit length
}

export function formatDate(date: Date | string): string {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function truncateText(text: string, maxLength: number): string {
  if (!text || text.length <= maxLength) return text || '';
  return text.substring(0, maxLength).trim() + '...';
}

export function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function getResourceTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    journal: 'Journal',
    article: 'Article',
    blog: 'Blog',
    institution: 'Institution',
  };
  return labels[type] || capitalizeFirst(type);
}

export function getStatusColor(status: string): 'default' | 'secondary' | 'destructive' | 'outline' {
  const colors: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'outline',
    approved: 'default',
    rejected: 'destructive',
  };
  return colors[status] || 'secondary';
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validateUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function extractDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function generateMetaDescription(description: string, maxLength: number = 160): string {
  const cleaned = description.replace(/\s+/g, ' ').trim();
  return truncateText(cleaned, maxLength);
}

export function generateKeywords(title: string, description: string): string[] {
  const text = `${title} ${description}`.toLowerCase();
  const words = text.match(/\b\w{3,}\b/g) || [];
  
  // Remove common words
  const stopWords = new Set([
    'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
    'from', 'up', 'about', 'into', 'through', 'during', 'before', 'after', 'above',
    'below', 'between', 'among', 'this', 'that', 'these', 'those', 'is', 'are', 'was',
    'were', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
    'could', 'should', 'may', 'might', 'must', 'can', 'shall'
  ]);
  
  const filtered = words.filter(word => !stopWords.has(word));
  
  // Count frequency and return top keywords
  const frequency: Record<string, number> = {};
  filtered.forEach(word => {
    frequency[word] = (frequency[word] || 0) + 1;
  });
  
  return Object.entries(frequency)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([word]) => word);
}

export function createSEOTitle(title: string, siteName: string = 'Research Platform'): string {
  const maxLength = 60;
  const separator = ' | ';
  const available = maxLength - siteName.length - separator.length;
  
  if (title.length <= available) {
    return `${title}${separator}${siteName}`;
  }
  
  return `${truncateText(title, available)}${separator}${siteName}`;
}

export function isValidISSN(issn: string): boolean {
  // Remove hyphens and spaces
  const cleaned = issn.replace(/[-\s]/g, '');
  
  // Check format (8 digits)
  if (!/^\d{8}$/.test(cleaned)) return false;
  
  // Calculate check digit
  let sum = 0;
  for (let i = 0; i < 7; i++) {
    sum += parseInt(cleaned[i]) * (8 - i);
  }
  
  const checkDigit = (11 - (sum % 11)) % 11;
  const lastDigit = cleaned[7] === 'X' ? 10 : parseInt(cleaned[7]);
  
  return checkDigit === lastDigit;
}

export function formatISSN(issn: string): string {
  const cleaned = issn.replace(/[-\s]/g, '');
  if (cleaned.length === 8) {
    return `${cleaned.substring(0, 4)}-${cleaned.substring(4)}`;
  }
  return issn;
}

export function isValidDOI(doi: string): boolean {
  const doiRegex = /^10\.\d{4,}\/[^\s]+$/;
  return doiRegex.test(doi);
}

export function formatDOI(doi: string): string {
  // Remove common prefixes if present
  const cleaned = doi.replace(/^(https?:\/\/)?(dx\.)?doi\.org\//, '');
  return cleaned.startsWith('10.') ? cleaned : doi;
}