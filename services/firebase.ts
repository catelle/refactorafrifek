import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  startAfter,
  DocumentSnapshot
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { db, storage } from '@/lib/firebase';
import { Resource, ResourceType, ResourceStatus } from '@/types/resource';
import { generateSlug } from '@/lib/utils';

export class FirebaseService {
  private static readonly COLLECTION_NAME = 'resources';

  // Create a new resource
  static async createResource(resourceData: Omit<Resource, 'id' | 'createdAt' | 'updatedAt' | 'slug'>): Promise<string> {
    try {
      const slug = generateSlug(resourceData.title);
      const now = new Date();
      
      const docRef = await addDoc(collection(db, this.COLLECTION_NAME), {
        ...resourceData,
        slug,
        createdAt: now,
        updatedAt: now,
      });

      return docRef.id;
    } catch (error) {
      console.error('Error creating resource:', error);
      throw new Error('Failed to create resource');
    }
  }

  // Get resource by ID
  static async getResourceById(id: string): Promise<Resource | null> {
    try {
      const docRef = doc(db, this.COLLECTION_NAME, id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return {
          id: docSnap.id,
          ...docSnap.data(),
          createdAt: docSnap.data().createdAt?.toDate(),
          updatedAt: docSnap.data().updatedAt?.toDate(),
        } as Resource;
      }

      return null;
    } catch (error) {
      console.error('Error getting resource:', error);
      throw new Error('Failed to get resource');
    }
  }

  // Get resource by slug
  static async getResourceBySlug(slug: string): Promise<Resource | null> {
    try {
      const q = query(
        collection(db, this.COLLECTION_NAME),
        where('slug', '==', slug),
        where('status', '==', 'approved'),
        limit(1)
      );

      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return {
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
          updatedAt: doc.data().updatedAt?.toDate(),
        } as Resource;
      }

      return null;
    } catch (error) {
      console.error('Error getting resource by slug:', error);
      throw new Error('Failed to get resource');
    }
  }

  // Get resources with pagination and filtering
  static async getResources(
    type?: ResourceType,
    limitCount: number = 20,
    lastDoc?: DocumentSnapshot,
    status: ResourceStatus = 'approved'
  ): Promise<Resource[]> {
    try {
      let q = query(
        collection(db, this.COLLECTION_NAME),
        where('status', '==', status),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );

      if (type) {
        q = query(
          collection(db, this.COLLECTION_NAME),
          where('type', '==', type),
          where('status', '==', status),
          orderBy('createdAt', 'desc'),
          limit(limitCount)
        );
      }

      if (lastDoc) {
        q = query(q, startAfter(lastDoc));
      }

      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      })) as Resource[];
    } catch (error) {
      console.error('Error getting resources:', error);
      throw new Error('Failed to get resources');
    }
  }

  // Search resources
  static async searchResources(
    searchTerm: string,
    type?: ResourceType,
    limitCount: number = 20
  ): Promise<Resource[]> {
    try {
      // Note: Firestore doesn't support full-text search natively
      // This is a basic implementation - consider using Algolia or similar for production
      let q = query(
        collection(db, this.COLLECTION_NAME),
        where('status', '==', 'approved'),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );

      if (type) {
        q = query(
          collection(db, this.COLLECTION_NAME),
          where('type', '==', type),
          where('status', '==', 'approved'),
          orderBy('createdAt', 'desc'),
          limit(limitCount)
        );
      }

      const querySnapshot = await getDocs(q);
      
      const resources = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      })) as Resource[];

      // Client-side filtering for search term
      const searchLower = searchTerm.toLowerCase();
      return resources.filter(resource => 
        resource.title.toLowerCase().includes(searchLower) ||
        resource.description.toLowerCase().includes(searchLower)
      );
    } catch (error) {
      console.error('Error searching resources:', error);
      throw new Error('Failed to search resources');
    }
  }

  // Update resource
  static async updateResource(id: string, updates: Partial<Resource>): Promise<void> {
    try {
      const docRef = doc(db, this.COLLECTION_NAME, id);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error updating resource:', error);
      throw new Error('Failed to update resource');
    }
  }

  // Delete resource
  static async deleteResource(id: string): Promise<void> {
    try {
      const docRef = doc(db, this.COLLECTION_NAME, id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Error deleting resource:', error);
      throw new Error('Failed to delete resource');
    }
  }

  // Upload file
  static async uploadFile(file: File, path: string): Promise<string> {
    try {
      const storageRef = ref(storage, path);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      return downloadURL;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw new Error('Failed to upload file');
    }
  }

  // Delete file
  static async deleteFile(path: string): Promise<void> {
    try {
      const storageRef = ref(storage, path);
      await deleteObject(storageRef);
    } catch (error) {
      console.error('Error deleting file:', error);
      throw new Error('Failed to delete file');
    }
  }

  // Get resources by country
  static async getResourcesByCountry(country: string, limitCount: number = 20): Promise<Resource[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION_NAME),
        where('country', '==', country),
        where('status', '==', 'approved'),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );

      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      })) as Resource[];
    } catch (error) {
      console.error('Error getting resources by country:', error);
      throw new Error('Failed to get resources by country');
    }
  }

  // Get resource statistics
  static async getResourceStats(): Promise<{
    total: number;
    byType: Record<ResourceType, number>;
    byStatus: Record<ResourceStatus, number>;
  }> {
    try {
      const querySnapshot = await getDocs(collection(db, this.COLLECTION_NAME));
      
      const stats = {
        total: querySnapshot.size,
        byType: {
          journal: 0,
          article: 0,
          blog: 0,
          institution: 0,
        } as Record<ResourceType, number>,
        byStatus: {
          pending: 0,
          approved: 0,
          rejected: 0,
        } as Record<ResourceStatus, number>,
      };

      querySnapshot.docs.forEach(doc => {
        const data = doc.data();
        stats.byType[data.type as ResourceType]++;
        stats.byStatus[data.status as ResourceStatus]++;
      });

      return stats;
    } catch (error) {
      console.error('Error getting resource stats:', error);
      throw new Error('Failed to get resource statistics');
    }
  }
}