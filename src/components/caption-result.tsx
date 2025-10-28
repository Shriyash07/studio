'use client';

import type { CaptionResult } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';
import { Sparkles, Image as ImageIcon, Copy, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';

type CaptionResultDisplayProps = {
  result: CaptionResult | null;
  isLoading: boolean;
};

export function CaptionResultDisplay({ result, isLoading }: CaptionResultDisplayProps) {
  if (isLoading && !result) {
    return <LoadingState />;
  }

  if (!result) {
    return <WelcomeState />;
  }

  // A specific loading state for when we have a temporary result
  if (isLoading && result) {
    return <ResultCard result={result} isProcessing={true} />;
  }

  return <ResultCard result={result} isProcessing={false} />;
}

function ResultCard({ result, isProcessing }: { result: CaptionResult, isProcessing: boolean }) {
  const { toast } = useToast();

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: `${type} Copied!`,
      description: `The ${type.toLowerCase()} has been copied to your clipboard.`,
    });
  };
  
  const isCaptionLoading = result.emotionalCaption.includes('Generating...') || result.emotionalCaption.includes('Analyzing...');
  const isPromptLoading = result.imageGenerationPrompt?.includes('Generating...');

  return (
    <Card className="overflow-hidden shadow-lg">
      <div className="grid md:grid-cols-2">
        <div className="relative aspect-[4/3] bg-muted">
          <Image
            src={result.imageUrl}
            alt={result.imageHint}
            data-ai-hint={result.imageHint}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
            unoptimized={result.imageUrl.startsWith('data:')} // Prevent Next.js optimization for local data URIs
          />
        </div>
        <div className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline text-2xl">
              <Sparkles className="h-6 w-6 text-primary" />
              Generated Caption
            </CardTitle>
            <CardDescription>
              AI-powered with an emotional touch.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow space-y-4">
            {isCaptionLoading ? (
              <div className="flex items-center space-x-2 text-lg">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>{result.emotionalCaption}</span>
              </div>
            ) : (
              <p className="text-lg leading-relaxed">{result.emotionalCaption}</p>
            )}

            <div className="space-y-2">
              <Label htmlFor="image-prompt">AI Image Prompt</Label>
              {isPromptLoading ? (
                 <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{result.imageGenerationPrompt}</span>
                </div>
              ) : (
                <>
                  <Textarea
                    id="image-prompt"
                    readOnly
                    value={result.imageGenerationPrompt || ''}
                    className="h-24 resize-none bg-muted"
                  />
                  <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopy(result.imageGenerationPrompt || '', 'Image Prompt')}
                      disabled={isProcessing || !result.imageGenerationPrompt}
                    >
                      <Copy className="mr-2 h-4 w-4" />
                      Copy Prompt
                    </Button>
                </>
              )}
            </div>
          </CardContent>
          <CardFooter className="flex-wrap gap-2">
             <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(result.emotionalCaption, 'Caption')}
                disabled={isProcessing || isCaptionLoading}
              >
                <Copy className="mr-2 h-4 w-4" />
                Copy Caption
              </Button>
          </CardFooter>
        </div>
      </div>
    </Card>
  );
}


function LoadingState() {
  return (
    <Card className="overflow-hidden shadow-lg">
      <div className="grid md:grid-cols-2" aria-live="polite" aria-busy="true">
        <div className="relative aspect-[4/3] bg-muted">
          <Skeleton className="h-full w-full" />
        </div>
        <div className="flex flex-col">
          <CardHeader>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-3/4" />
            </div>
            <div className="space-y-2">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-9 w-32" />
            </div>
          </CardContent>
        </div>
      </div>
    </Card>
  );
}

function WelcomeState() {
  return (
    <div className="flex h-full min-h-[400px] flex-col items-center justify-center rounded-lg border-2 border-dashed bg-card p-8 text-center">
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary/10">
        <ImageIcon className="h-12 w-12 text-primary" />
      </div>
      <h3 className="mt-6 font-headline text-2xl">Your result will appear here</h3>
      <p className="mt-2 text-muted-foreground">
        Upload an image to get started and let our AI generate a creative caption for you.
      </p>
    </div>
  );
}
