'use client';

import { useState, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { generateInitialCaption } from '@/ai/flows/generate-initial-caption';
import { addEmotionalToneToCaption } from '@/ai/flows/add-emotional-tone-to-caption';
import type { CaptionResult } from '@/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const initialHistory: CaptionResult[] = PlaceHolderImages.map((img, index) => ({
  id: img.id,
  imageUrl: img.imageUrl,
  imageHint: img.imageHint,
  emotionalCaption: `A caption reflecting the emotion of: ${img.description}`,
  createdAt: new Date(Date.now() - index * 1000 * 60 * 60 * 24),
}));

export function useEmotiCap() {
  const [history, setHistory] = useState<CaptionResult[]>(initialHistory);
  const [currentResult, setCurrentResult] = useState<CaptionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleFileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const generateCaption = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    setCurrentResult(null);

    try {
      const photoDataUri = await handleFileToDataUri(file);

      // Set a temporary result for immediate UI feedback
      const tempId = `temp-${Date.now()}`;
      const tempResult: CaptionResult = {
        id: tempId,
        imageUrl: photoDataUri,
        imageHint: 'uploaded image',
        emotionalCaption: '',
        createdAt: new Date(),
      };
      setCurrentResult(tempResult);

      const { caption: initialCaption } = await generateInitialCaption({ photoDataUri });
      
      const { emotionalCaption } = await addEmotionalToneToCaption({
        imageDataUri: photoDataUri,
        caption: initialCaption,
      });

      const newResult: CaptionResult = {
        ...tempResult,
        id: `gen-${Date.now()}`,
        emotionalCaption,
      };

      setCurrentResult(newResult);
      setHistory(prev => [newResult, ...prev]);

      // Here you would also upload the file to Firebase Storage
      // and save the `newResult` data to Firestore.

    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(errorMessage);
      toast({
        variant: "destructive",
        title: "Caption Generation Failed",
        description: errorMessage,
      });
      setCurrentResult(null); // Clear temporary result on error
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const selectHistoryItem = useCallback((item: CaptionResult) => {
    setCurrentResult(item);
  }, []);

  return {
    history,
    currentResult,
    isLoading,
    error,
    generateCaption,
    selectHistoryItem,
  };
}
