"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, X, FileText, Globe, AlertCircle, CheckCircle } from 'lucide-react';
import { ResourceInput, resourceSchema } from '@/lib/validations';
import { ResourceType } from '@/types/resource';

interface ResourceFormProps {
  onSubmit: (data: ResourceInput, files?: File[]) => Promise<void>;
  isSubmitting?: boolean;
  initialData?: Partial<ResourceInput>;
}

export default function ResourceForm({ onSubmit, isSubmitting = false, initialData }: ResourceFormProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [resourceType, setResourceType] = useState<ResourceType>(initialData?.type || 'journal');

  const form = useForm<ResourceInput>({
    resolver: zodResolver(resourceSchema),
    defaultValues: {
      type: 'journal',
      status: 'pending',
      ...initialData,
    },
  });

  const handleSubmit = async (data: ResourceInput) => {
    try {
      setSubmitMessage(null);
      setUploadProgress(0);
      
      await onSubmit(data, selectedFiles);
      
      setSubmitMessage({ type: 'success', message: 'Resource submitted successfully!' });
      form.reset();
      setSelectedFiles([]);
    } catch (error) {
      setSubmitMessage({ 
        type: 'error', 
        message: error instanceof Error ? error.message : 'Failed to submit resource' 
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter(file => {
      const isValidType = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(file.type);
      const isValidSize = file.size <= 10 * 1024 * 1024; // 10MB
      return isValidType && isValidSize;
    });
    
    setSelectedFiles(prev => [...prev, ...validFiles]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const renderJournalFields = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <Label htmlFor="publisher">Publisher *</Label>
        <Input
          id="publisher"
          {...form.register('publisher')}
          placeholder="Enter publisher name"
        />
        {form.formState.errors.publisher && (
          <p className="text-sm text-red-600 mt-1">{form.formState.errors.publisher.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="discipline">Discipline *</Label>
        <Input
          id="discipline"
          {...form.register('discipline')}
          placeholder="Enter discipline"
        />
        {form.formState.errors.discipline && (
          <p className="text-sm text-red-600 mt-1">{form.formState.errors.discipline.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="country">Country *</Label>
        <Select onValueChange={(value) => form.setValue('country', value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select country" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Algeria">Algeria</SelectItem>
            <SelectItem value="Egypt">Egypt</SelectItem>
            <SelectItem value="Morocco">Morocco</SelectItem>
            <SelectItem value="Nigeria">Nigeria</SelectItem>
            <SelectItem value="South Africa">South Africa</SelectItem>
            {/* Add more African countries */}
          </SelectContent>
        </Select>
        {form.formState.errors.country && (
          <p className="text-sm text-red-600 mt-1">{form.formState.errors.country.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="frequency">Frequency *</Label>
        <Select onValueChange={(value) => form.setValue('frequency', value as any)}>
          <SelectTrigger>
            <SelectValue placeholder="Select frequency" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="yearly">Yearly</SelectItem>
            <SelectItem value="monthly">Monthly</SelectItem>
            <SelectItem value="weekly">Weekly</SelectItem>
            <SelectItem value="daily">Daily</SelectItem>
            <SelectItem value="quarterly">Quarterly</SelectItem>
            <SelectItem value="biannual">Biannual</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="licenseType">License Type *</Label>
        <Select onValueChange={(value) => form.setValue('licenseType', value as any)}>
          <SelectTrigger>
            <SelectValue placeholder="Select license" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="open-access">Open Access</SelectItem>
            <SelectItem value="subscription">Subscription</SelectItem>
            <SelectItem value="free">Free</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="cc-by">CC BY</SelectItem>
            <SelectItem value="cc-by-sa">CC BY-SA</SelectItem>
            <SelectItem value="cc-by-nc">CC BY-NC</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="issn">ISSN</Label>
        <Input
          id="issn"
          {...form.register('issn')}
          placeholder="0000-0000"
        />
      </div>

      <div>
        <Label htmlFor="issnOnline">Online ISSN</Label>
        <Input
          id="issnOnline"
          {...form.register('issnOnline')}
          placeholder="0000-0000"
        />
      </div>

      <div>
        <Label htmlFor="issnPrint">Print ISSN</Label>
        <Input
          id="issnPrint"
          {...form.register('issnPrint')}
          placeholder="0000-0000"
        />
      </div>

      <div>
        <Label htmlFor="chiefEditor">Chief Editor</Label>
        <Input
          id="chiefEditor"
          {...form.register('chiefEditor')}
          placeholder="Enter chief editor name"
        />
      </div>

      <div>
        <Label htmlFor="impactFactor">Impact Factor</Label>
        <Input
          id="impactFactor"
          type="number"
          step="0.001"
          {...form.register('impactFactor', { valueAsNumber: true })}
          placeholder="0.000"
        />
      </div>
    </div>
  );

  const renderArticleFields = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="md:col-span-2">
        <Label htmlFor="authors">Authors *</Label>
        <Textarea
          id="authors"
          placeholder="Enter authors (one per line)"
          className="min-h-[100px]"
        />
        <p className="text-sm text-gray-600 mt-1">Enter each author on a new line</p>
      </div>

      <div>
        <Label htmlFor="journal">Journal</Label>
        <Input
          id="journal"
          placeholder="Journal name"
        />
      </div>

      <div>
        <Label htmlFor="publishedDate">Published Date *</Label>
        <Input
          id="publishedDate"
          type="date"
        />
      </div>

      <div>
        <Label htmlFor="doi">DOI</Label>
        <Input
          id="doi"
          placeholder="10.1000/182"
        />
      </div>

      <div>
        <Label htmlFor="articleType">Article Type *</Label>
        <Select>
          <SelectTrigger>
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pdf">PDF</SelectItem>
            <SelectItem value="word">Word</SelectItem>
            <SelectItem value="html">HTML</SelectItem>
            <SelectItem value="epub">EPUB</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="citationCount">Citation Count</Label>
        <Input
          id="citationCount"
          type="number"
          placeholder="0"
        />
      </div>
    </div>
  );

  const renderBlogFields = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <Label htmlFor="author">Author *</Label>
        <Input
          id="author"
          placeholder="Author name"
        />
      </div>

      <div>
        <Label htmlFor="website">Website *</Label>
        <Input
          id="website"
          type="url"
          placeholder="https://example.com"
        />
      </div>

      <div>
        <Label htmlFor="lastUpdated">Last Updated *</Label>
        <Input
          id="lastUpdated"
          type="date"
        />
      </div>

      <div>
        <Label htmlFor="categories">Categories *</Label>
        <Textarea
          id="categories"
          placeholder="Enter categories (one per line)"
          rows={3}
        />
      </div>
    </div>
  );

  const renderInstitutionFields = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="md:col-span-2">
        <Label htmlFor="address">Address *</Label>
        <Textarea
          id="address"
          placeholder="Enter full address"
          rows={3}
        />
      </div>

      <div>
        <Label htmlFor="country">Country *</Label>
        <Select>
          <SelectTrigger>
            <SelectValue placeholder="Select country" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Algeria">Algeria</SelectItem>
            <SelectItem value="Egypt">Egypt</SelectItem>
            <SelectItem value="Morocco">Morocco</SelectItem>
            {/* Add more countries */}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="contactEmail">Contact Email *</Label>
        <Input
          id="contactEmail"
          type="email"
          placeholder="contact@institution.edu"
        />
      </div>

      <div>
        <Label htmlFor="contactPhone">Contact Phone</Label>
        <Input
          id="contactPhone"
          type="tel"
          placeholder="+1234567890"
        />
      </div>

      <div>
        <Label htmlFor="website">Website *</Label>
        <Input
          id="website"
          type="url"
          placeholder="https://institution.edu"
        />
      </div>

      <div>
        <Label htmlFor="establishedYear">Established Year</Label>
        <Input
          id="establishedYear"
          type="number"
          min="1800"
          max={new Date().getFullYear()}
          placeholder="1950"
        />
      </div>

      <div className="md:col-span-2">
        <Label htmlFor="researchAreas">Research Areas *</Label>
        <Textarea
          id="researchAreas"
          placeholder="Enter research areas (one per line)"
          rows={4}
        />
      </div>
    </div>
  );

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Submit Resource
        </CardTitle>
        <CardDescription>
          Add a new academic resource to the platform
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Submit Message */}
          {submitMessage && (
            <Alert className={submitMessage.type === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
              {submitMessage.type === 'success' ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <AlertCircle className="h-4 w-4 text-red-600" />
              )}
              <AlertDescription className={submitMessage.type === 'success' ? 'text-green-800' : 'text-red-800'}>
                {submitMessage.message}
              </AlertDescription>
            </Alert>
          )}

          {/* Resource Type Selection */}
          <div>
            <Label htmlFor="type">Resource Type *</Label>
            <Select 
              value={resourceType} 
              onValueChange={(value) => {
                setResourceType(value as ResourceType);
                form.setValue('type', value as ResourceType);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select resource type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="journal">Journal</SelectItem>
                <SelectItem value="article">Article</SelectItem>
                <SelectItem value="blog">Blog</SelectItem>
                <SelectItem value="institution">Institution</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Common Fields */}
          <div className="grid grid-cols-1 gap-4">
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                {...form.register('title')}
                placeholder="Enter resource title"
              />
              {form.formState.errors.title && (
                <p className="text-sm text-red-600 mt-1">{form.formState.errors.title.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                {...form.register('description')}
                placeholder="Enter detailed description"
                rows={4}
              />
              {form.formState.errors.description && (
                <p className="text-sm text-red-600 mt-1">{form.formState.errors.description.message}</p>
              )}
            </div>
          </div>

          {/* Type-specific Fields */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                {resourceType.charAt(0).toUpperCase() + resourceType.slice(1)} Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              {resourceType === 'journal' && renderJournalFields()}
              {resourceType === 'article' && renderArticleFields()}
              {resourceType === 'blog' && renderBlogFields()}
              {resourceType === 'institution' && renderInstitutionFields()}
            </CardContent>
          </Card>

          {/* File Upload */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Upload className="w-5 h-5" />
                File Upload
              </CardTitle>
              <CardDescription>
                Upload supporting files (images, documents, etc.)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Input
                    type="file"
                    multiple
                    accept="image/*,.pdf"
                    onChange={handleFileChange}
                    className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/80"
                  />
                  <p className="text-sm text-gray-600 mt-2">
                    Accepted formats: JPEG, PNG, WebP, PDF (max 10MB each)
                  </p>
                </div>

                {selectedFiles.length > 0 && (
                  <div className="space-y-2">
                    <Label>Selected Files:</Label>
                    {selectedFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm">{file.name}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(index)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {uploadProgress > 0 && uploadProgress < 100 && (
                  <div className="space-y-2">
                    <Label>Upload Progress:</Label>
                    <Progress value={uploadProgress} />
                    <p className="text-sm text-gray-600">{uploadProgress}% complete</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline">
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Resource'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}