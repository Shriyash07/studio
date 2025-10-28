'use client';

import { useState, useCallback, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { generateInitialCaption } from '@/ai/flows/generate-initial-caption';
import { addEmotionalToneToCaption } from '@/ai/flows/add-emotional-tone-to-caption';
import { generateImagePrompt } from '@/ai/flows/generate-image-prompt';
import type { CaptionResult } from '@/types';
import { useFirebase, useMemoFirebase } from '@/firebase';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { useCollection } from '@/firebase';

export function useEmotiCap() {
  const { user, firestore } = useFirebase();
  const storage = getStorage();
  
  const captionsQuery = useMemoFirebase(
    () => user ? query(collection(firestore, `users/${user.uid}/captions`), orderBy('createdAt', 'desc')) : null,
    [firestore, user]
  );
  const { data: history, isLoading: isHistoryLoading } = useCollection<CaptionResult>(captionsQuery);

  const [currentResult, setCurrentResult] = useState<CaptionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!currentResult && history && history.length > 0) {
      setCurrentResult(history[0]);
    }
  }, [history, currentResult]);

  const handleFileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const uploadImage = async (file: File, userId: string): Promise<{ downloadURL: string, storagePath: string }> => {
    const storagePath = `images/${userId}/${Date.now()}_${file.name}`;
    const storageRef = ref(storage, storagePath);
    await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(storageRef);
    return { downloadURL, storagePath };
  };

  const generateCaption = useCallback(async (file: File) => {
    if (!user) {
        toast({
            variant: "destructive",
            title: "Authentication Error",
            description: "You must be logged in to generate captions.",
        });
        return;
    }

    setIsLoading(true);
    setError(null);
    setCurrentResult(null);

    try {
      const photoDataUri = await handleFileToDataUri(file);

      // Set a temporary result to show loading state immediately
      const tempId = `temp-${Date.now()}`;
      const tempResult: Omit<CaptionResult, 'id' | 'createdAt'> = {
        imageUrl: photoDataUri,
        imageStoragePath: '',
        imageHint: 'uploaded image',
        initialCaption: '',
        emotionalCaption: 'Generating...',
        imageGenerationPrompt: 'Generating...',
        userId: user.uid,
      };
      setCurrentResult({ ...tempResult, id: tempId, createdAt: new Date() });

      // Run image upload and all AI calls in parallel
      const [
        { downloadURL, storagePath },
        { caption: initialCaption },
        { imageGenerationPrompt },
      ] = await Promise.all([
        uploadImage(file, user.uid),
        generateInitialCaption({ photoDataUri }),
        generateImagePrompt({ imageDataUri: photoDataUri }),
      ]);
      
      // The emotional caption depends on the initial caption, so it runs after
      const { emotionalCaption } = await addEmotionalToneToCaption({
        imageDataUri: photoDataUri,
        caption: initialCaption,
      });

      const newResult: Omit<CaptionResult, 'id' | 'createdAt'> = {
        imageUrl: downloadURL,
        imageStoragePath: storagePath,
        imageHint: 'user image',
        initialCaption,
        emotionalCaption,
        imageGenerationPrompt,
        userId: user.uid,
      };

      const docRef = await addDoc(collection(firestore, `users/${user.uid}/captions`), {
        ...newResult,
        createdAt: serverTimestamp(),
      });
      
      setCurrentResult({ ...newResult, id: docRef.id, createdAt: new Date() });

    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(errorMessage);
      toast({
        variant: "destructive",
        title: "Caption Generation Failed",
        description: errorMessage,
      });
      setCurrentResult(null);
    } finally {
      setIsLoading(false);
    }
  }, [user, storage, firestore, toast]);

  const selectHistoryItem = useCallback((item: CaptionResult) => {
    setCurrentResult(item);
  }, []);

  return {
    history: history || [],
    currentResult,
    isLoading: isLoading || isHistoryLoading,
    error,
    generateCaption,
    selectHistoryItem,
  };
}
