import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { resourceSchema, ResourceFormData } from '@/lib/validations';
import { ResourceType } from '@/types/resource';
import { FirebaseService } from '@/services/firebase';
import { ZenodoService } from '@/services/zenodo';

export function useResourceForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const form = useForm<ResourceFormData>({
    resolver: zodResolver(resourceSchema),
    defaultValues: {
      type: 'journal',
      title: '',
      description: '',
    },
  });

  const watchedType = form.watch('type');

  const clearFieldsForType = (newType: ResourceType) => {
    const fieldsToKeep = ['type', 'title', 'description'];
    const currentValues = form.getValues();
    
    // Reset form with only the fields that should be kept
    const newValues: Partial<ResourceFormData> = {
      type: newType,
      title: currentValues.title,
      description: currentValues.description,
    };
    
    form.reset(newValues);
  };

  const onSubmit = async (data: ResourceFormData) => {
    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      // Create resource in Firebase
      const resourceId = await FirebaseService.createResource({
        ...data,
        status: 'pending',
        userId: 'current-user-id', // Replace with actual user ID from auth
      });

      // Upload files if any
      let files = undefined;
      if (data.files && data.files.length > 0) {
        files = await FirebaseService.uploadFiles(data.files, resourceId);
        
        // Update resource with file URLs
        await FirebaseService.updateResource(resourceId, { files });
      }

      // Submit to Zenodo (optional)
      try {
        const resource = await FirebaseService.getResource(resourceId);
        if (resource) {
          const zenodoId = await ZenodoService.submitResource(resource);
          await FirebaseService.updateResource(resourceId, { zenodoId });
        }
      } catch (zenodoError) {
        console.warn('Zenodo submission failed:', zenodoError);
        // Continue without Zenodo submission
      }

      setSubmitSuccess(true);
      form.reset();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    form,
    watchedType,
    isSubmitting,
    submitError,
    submitSuccess,
    onSubmit: form.handleSubmit(onSubmit),
    clearFieldsForType,
  };
}