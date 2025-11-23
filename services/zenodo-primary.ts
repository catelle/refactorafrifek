import { Resource } from '@/types/resource';

const BASE_URL = 'https://zenodo.org/api';
const ACCESS_TOKEN = process.env.ZENODO_ACCESS_TOKEN || 'yAaXMYIDBmum36c7Boz2RJjQwNBU86N3kHU6eBXEtMM2q4TMlv43ZdjpMtU2';

const headers = {
  'Authorization': `Bearer ${ACCESS_TOKEN}`,
  'Content-Type': 'application/json',
};

export class ZenodoPrimaryService {
  // Submit resource directly to Zenodo
  static async submitResource(data: any, files?: File[]): Promise<{ id: number; doi: string }> {
    // Create deposition
    const deposition = await fetch(`${BASE_URL}/deposit/depositions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({}),
    }).then(res => res.json());

    // Update metadata
    const metadata = this.createMetadata(data);
    await fetch(`${BASE_URL}/deposit/depositions/${deposition.id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ metadata }),
    });

    // Upload files
    if (files?.length) {
      for (const file of files) {
        const formData = new FormData();
        formData.append('file', file);
        await fetch(`${BASE_URL}/deposit/depositions/${deposition.id}/files`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${ACCESS_TOKEN}` },
          body: formData,
        });
      }
    }

    // Publish
    const published = await fetch(`${BASE_URL}/deposit/depositions/${deposition.id}/actions/publish`, {
      method: 'POST',
      headers,
    }).then(res => res.json());

    return { id: published.id, doi: published.doi };
  }

  // Get published resources
  static async getResources(type?: string, size = 20): Promise<any[]> {
    const query = type ? `resource_type.type:publication AND resource_type.subtype:${type}` : '';
    const response = await fetch(`${BASE_URL}/records?q=${query}&size=${size}&sort=mostrecent`);
    const data = await response.json();
    
    return data.hits?.hits?.map((hit: any) => ({
      id: hit.id,
      title: hit.metadata.title,
      description: hit.metadata.description,
      doi: hit.doi,
      created: hit.created,
      type: hit.metadata.resource_type?.subtype || 'other',
      ...hit.metadata
    })) || [];
  }

  // Get single resource
  static async getResource(id: string): Promise<any> {
    const response = await fetch(`${BASE_URL}/records/${id}`);
    return response.json();
  }

  private static createMetadata(data: any) {
    return {
      title: data.title,
      description: data.description,
      creators: [{ name: data.author || 'Research Platform' }],
      resource_type: { type: 'publication', subtype: data.type === 'journal' ? 'article' : 'other' },
      access_right: 'open',
      license: 'cc-by-4.0',
      publication_date: new Date().toISOString().split('T')[0],
      keywords: data.keywords?.split(',') || [],
    };
  }
}