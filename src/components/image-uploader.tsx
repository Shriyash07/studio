'use client';

import { useState, useCallback, DragEvent } from 'react';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

type ImageUploaderProps = {
  onUpload: (file: File) => void;
  isLoading: boolean;
};

export function ImageUploader({ onUpload, isLoading }: ImageUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const { toast } = useToast();

  const handleFile = useCallback((file: File | undefined | null) => {
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit for GenAI API
        toast({
          variant: "destructive",
          title: "Image too large",
          description: "Please upload an image smaller than 4MB.",
        });
        return;
      }
      if (!file.type.startsWith('image/')) {
        toast({
            variant: "destructive",
            title: "Invalid file type",
            description: "Please upload an image file (e.g., JPEG, PNG).",
        });
        return;
      }
      setPreview(URL.createObjectURL(file));
      onUpload(file);
    }
  }, [onUpload, toast]);
  
  const handleDrag = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [handleFile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="font-headline text-2xl">Upload an Image</h2>
      <div 
        onDragEnter={handleDrag} 
        onDragLeave={handleDrag} 
        onDragOver={handleDrag} 
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center w-full p-8 border-2 border-dashed rounded-lg transition-colors
        ${dragActive ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}
        ${isLoading ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
      >
        <input 
            id="dropzone-file" 
            type="file" 
            className="hidden" 
            accept="image/*"
            onChange={handleChange}
            disabled={isLoading}
        />
        <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full cursor-pointer">
            {preview && !isLoading ? (
              <Image src={preview} alt="Image preview" width={200} height={150} className="max-h-48 w-auto rounded-md object-contain" />
            ) : (
                <div className="flex flex-col items-center justify-center text-center">
                    <UploadCloud className="w-10 h-10 mb-4 text-muted-foreground" />
                    <p className="mb-2 text-sm text-muted-foreground">
                        <span className="font-semibold text-primary">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-muted-foreground">PNG, JPG, GIF up to 4MB</p>
                </div>
            )}
        </label>
      </div>
      <Button 
        onClick={() => document.getElementById('dropzone-file')?.click()}
        disabled={isLoading}
        className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
        size="lg"
      >
        {isLoading ? (
            <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
            </>
        ) : 'Choose a file'}
      </Button>
    </div>
  );
}
