import { Resource } from '@/types/resource';

interface ZenodoDeposition {
  id: number;
  doi: string;
  doi_url: string;
  conceptdoi: string;
  conceptdoi_url: string;
  state: 'draft' | 'published';
  submitted: boolean;
}

interface ZenodoMetadata {
  title: string;
  description: string;
  creators: Array<{
    name: string;
    affiliation?: string;
    orcid?: string;
  }>;
  keywords?: string[];
  subjects?: Array<{
    term: string;
    identifier?: string;
    scheme?: string;
  }>;
  publication_date: string;
  resource_type: {
    type: 'publication';
    subtype: 'article' | 'book' | 'section' | 'conferencepaper' | 'thesis' | 'technicalnote' | 'workingpaper' | 'report' | 'deliverable' | 'milestone' | 'proposal' | 'softwaredocumentation' | 'other';
  };
  access_right: 'open' | 'embargoed' | 'restricted' | 'closed';
  license?: string;
  embargo_date?: string;
  access_conditions?: string;
  doi?: string;
  prereserve_doi?: boolean;
  related_identifiers?: Array<{
    identifier: string;
    relation: string;
    resource_type?: string;
  }>;
  contributors?: Array<{
    name: string;
    type: string;
    affiliation?: string;
    orcid?: string;
  }>;
  references?: string[];
  version?: string;
  language?: string;
  locations?: Array<{
    lat: number;
    lon: number;
    place?: string;
    description?: string;
  }>;
  dates?: Array<{
    start: string;
    end?: string;
    type: string;
    description?: string;
  }>;
  method?: string;
}

export class ZenodoService {
  private static readonly BASE_URL = process.env.NODE_ENV === 'production' 
    ? 'https://zenodo.org/api'
    : 'https://sandbox.zenodo.org/api';
  
  private static readonly ACCESS_TOKEN = process.env.ZENODO_ACCESS_TOKEN;

  private static getHeaders(): HeadersInit {
    if (!this.ACCESS_TOKEN) {
      throw new Error('Zenodo access token not configured');
    }

    return {
      'Authorization': `Bearer ${this.ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    };
  }

  // Create a new deposition
  static async createDeposition(): Promise<ZenodoDeposition> {
    try {
      const response = await fetch(`${this.BASE_URL}/deposit/depositions`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({}),
      });

      if (!response.ok) {
        throw new Error(`Zenodo API error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating Zenodo deposition:', error);
      throw new Error('Failed to create Zenodo deposition');
    }
  }

  // Update deposition metadata
  static async updateDepositionMetadata(
    depositionId: number, 
    metadata: ZenodoMetadata
  ): Promise<ZenodoDeposition> {
    try {
      const response = await fetch(`${this.BASE_URL}/deposit/depositions/${depositionId}`, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify({ metadata }),
      });

      if (!response.ok) {
        throw new Error(`Zenodo API error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating Zenodo metadata:', error);
      throw new Error('Failed to update Zenodo metadata');
    }
  }

  // Upload file to deposition
  static async uploadFile(
    depositionId: number, 
    file: File
  ): Promise<void> {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${this.BASE_URL}/deposit/depositions/${depositionId}/files`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.ACCESS_TOKEN}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Zenodo API error: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error uploading file to Zenodo:', error);
      throw new Error('Failed to upload file to Zenodo');
    }
  }

  // Publish deposition
  static async publishDeposition(depositionId: number): Promise<ZenodoDeposition> {
    try {
      const response = await fetch(`${this.BASE_URL}/deposit/depositions/${depositionId}/actions/publish`, {
        method: 'POST',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Zenodo API error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error publishing Zenodo deposition:', error);
      throw new Error('Failed to publish Zenodo deposition');
    }
  }

  // Get deposition by ID
  static async getDeposition(depositionId: number): Promise<ZenodoDeposition> {
    try {
      const response = await fetch(`${this.BASE_URL}/deposit/depositions/${depositionId}`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Zenodo API error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting Zenodo deposition:', error);
      throw new Error('Failed to get Zenodo deposition');
    }
  }

  // Convert resource to Zenodo metadata
  static resourceToZenodoMetadata(resource: Resource): ZenodoMetadata {
    const baseMetadata: ZenodoMetadata = {
      title: resource.title,
      description: resource.description,
      creators: [{ name: 'Research Platform' }], // Default creator
      publication_date: new Date().toISOString().split('T')[0],
      resource_type: {
        type: 'publication',
        subtype: 'other',
      },
      access_right: 'open',
      prereserve_doi: true,
    };

    // Type-specific metadata mapping
    switch (resource.type) {
      case 'journal':
        return {
          ...baseMetadata,
          resource_type: {
            type: 'publication',
            subtype: 'article',
          },
          creators: resource.chiefEditor 
            ? [{ name: resource.chiefEditor, affiliation: resource.publisher }]
            : baseMetadata.creators,
          keywords: resource.keywords,
          subjects: resource.subjects?.map(subject => ({ term: subject })),
          license: this.mapLicenseType(resource.licenseType),
          related_identifiers: resource.issn ? [{
            identifier: resource.issn,
            relation: 'isIdenticalTo',
            resource_type: 'publication-journal',
          }] : undefined,
        };

      case 'article':
        return {
          ...baseMetadata,
          resource_type: {
            type: 'publication',
            subtype: 'article',
          },
          creators: resource.authors.map(author => ({ name: author })),
          keywords: resource.keywords,
          doi: resource.doi,
          references: resource.references,
          publication_date: resource.publishedDate.toISOString().split('T')[0],
        };

      case 'blog':
        return {
          ...baseMetadata,
          resource_type: {
            type: 'publication',
            subtype: 'other',
          },
          creators: [{ name: resource.author }],
          keywords: resource.tags,
          subjects: resource.categories.map(category => ({ term: category })),
          publication_date: resource.lastUpdated.toISOString().split('T')[0],
        };

      case 'institution':
        return {
          ...baseMetadata,
          resource_type: {
            type: 'publication',
            subtype: 'report',
          },
          creators: [{ name: resource.title, affiliation: resource.address }],
          subjects: resource.researchAreas.map(area => ({ term: area })),
          locations: [{
            place: `${resource.address}, ${resource.country}`,
            lat: 0, // Would need geocoding service
            lon: 0,
          }],
        };

      default:
        return baseMetadata;
    }
  }

  // Map license types to Zenodo license identifiers
  private static mapLicenseType(licenseType: string): string {
    const licenseMap: Record<string, string> = {
      'open-access': 'cc-by-4.0',
      'cc-by': 'cc-by-4.0',
      'cc-by-sa': 'cc-by-sa-4.0',
      'cc-by-nc': 'cc-by-nc-4.0',
      'free': 'cc0-1.0',
      'subscription': 'other-closed',
      'paid': 'other-closed',
    };

    return licenseMap[licenseType] || 'other-open';
  }

  // Submit resource to Zenodo (complete workflow)
  static async submitResource(
    resource: Resource, 
    files?: File[]
  ): Promise<{ depositionId: number; doi: string }> {
    try {
      // Create deposition
      const deposition = await this.createDeposition();

      // Prepare metadata
      const metadata = this.resourceToZenodoMetadata(resource);

      // Update metadata
      await this.updateDepositionMetadata(deposition.id, metadata);

      // Upload files if provided
      if (files && files.length > 0) {
        for (const file of files) {
          await this.uploadFile(deposition.id, file);
        }
      }

      // Publish deposition
      const publishedDeposition = await this.publishDeposition(deposition.id);

      return {
        depositionId: publishedDeposition.id,
        doi: publishedDeposition.doi,
      };
    } catch (error) {
      console.error('Error submitting resource to Zenodo:', error);
      throw new Error('Failed to submit resource to Zenodo');
    }
  }

  // Check if Zenodo is configured
  static isConfigured(): boolean {
    return !!this.ACCESS_TOKEN;
  }
}