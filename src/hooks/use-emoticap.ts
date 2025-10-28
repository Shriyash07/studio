'use client';

import { useState, useCallback, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { generateEmotionalCaption } from '@/ai/flows/generate-initial-caption';
import type { CaptionResult } from '@/types';
import { useFirebase, useMemoFirebase } from '@/firebase';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, query, orderBy, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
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

    let tempDocId: string | null = null;

    try {
      // 1. Get the local data URI for immediate UI feedback and AI processing
      const photoDataUri = await handleFileToDataUri(file);
      
      // 2. Optimistically update the UI with a temporary result
      const tempId = `temp-${Date.now()}`;
      const tempResult: CaptionResult = {
        id: tempId,
        imageUrl: photoDataUri,
        imageHint: 'uploaded image',
        emotionalCaption: 'Analyzing your image...',
        imageGenerationPrompt: 'Generating AI image prompt...',
        userId: user.uid,
        createdAt: new Date(),
        imageStoragePath: 'pending',
      };
      setCurrentResult(tempResult);

      // 3. Start AI generation and image upload in parallel
      const aiPromise = generateEmotionalCaption({ photoDataUri });
      const uploadPromise = uploadImage(file, user.uid);
      
      // 4. Wait for the AI result first, as it's usually faster
      const aiResult = await aiPromise;
      const { emotionalCaption, imageGenerationPrompt } = aiResult;
      
      // 5. Create the document in Firestore with temporary data (image path is pending)
      const newCaptionData: Omit<CaptionResult, 'id' | 'createdAt' | 'imageUrl' | 'imageStoragePath'> & { createdAt: any; imageStoragePath: string; imageUrl: string } = {
        userId: user.uid,
        emotionalCaption,
        imageGenerationPrompt,
        imageHint: 'user image',
        createdAt: serverTimestamp(),
        // We'll update these once the upload is complete
        imageStoragePath: 'pending',
        imageUrl: photoDataUri,
      };

      const docRef = await addDoc(collection(firestore, `users/${user.uid}/captions`), newCaptionData);
      tempDocId = docRef.id;
      
      // Update UI with AI results, still using local image
      setCurrentResult({
        ...tempResult,
        id: docRef.id,
        emotionalCaption,
        imageGenerationPrompt,
      });
      
      // 6. Wait for the upload to finish
      const { downloadURL, storagePath } = await uploadPromise;
      
      // 7. Finalize the document in Firestore with the real storage URL
      await updateDoc(doc(firestore, `users/${user.uid}/captions`, docRef.id), {
        imageUrl: downloadURL,
        imageStoragePath: storagePath,
      });

      // Final UI update with the permanent image URL
      setCurrentResult(prev => prev && { ...prev, imageUrl: downloadURL, imageStoragePath: storagePath });

    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(errorMessage);
      toast({
        variant: "destructive",
        title: "Caption Generation Failed",
        description: errorMessage,
      });
      // Clean up failed Firestore entry if it exists
      if (tempDocId && user) {
        // non-blocking cleanup
        // deleteDoc(doc(firestore, `users/${user.uid}/captions`, tempDocId));
      }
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
