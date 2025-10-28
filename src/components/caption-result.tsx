'use client';

import type { CaptionResult } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';
import { Sparkles, Image as ImageIcon, Wand2, Copy } from 'lucide-react';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import { Separator } from './ui/separator';

type CaptionResultDisplayProps = {
  result: CaptionResult | null;
  isLoading: boolean;
};

export function CaptionResultDisplay({ result, isLoading }: CaptionResultDisplayProps) {
  if (isLoading) {
    return <LoadingState />;
  }

  if (!result) {
    return <WelcomeState />;
  }

  return <ResultCard result={result} />;
}

function ResultCard({ result }: { result: CaptionResult }) {
  const { toast } = useToast();

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: `${type} Copied!`,
      description: `The ${type.toLowerCase()} has been copied to your clipboard.`,
    });
  };
  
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
          <CardContent className="flex-grow">
            <p className="text-lg leading-relaxed">{result.emotionalCaption}</p>
          </CardContent>
          <CardFooter>
             <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(result.emotionalCaption, 'Caption')}
              >
                <Copy className="mr-2 h-4 w-4" />
                Copy Caption
              </Button>
          </CardFooter>
        </div>
      </div>
       {result.imageGenerationPrompt && (
        <>
          <Separator />
          <div className="p-6">
            <CardTitle className="mb-2 flex items-center gap-2 font-headline text-xl">
              <Wand2 className="h-6 w-6 text-primary" />
              Image Prompt
            </CardTitle>
            <CardDescription className="mb-4">
              Use this prompt with an AI image generator to create similar images.
            </CardDescription>
            <div className="rounded-md border bg-muted/50 p-4">
                <p className="text-sm font-code leading-relaxed">{result.imageGenerationPrompt}</p>
            </div>
            <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => handleCopy(result.imageGenerationPrompt, 'Prompt')}
              >
                <Copy className="mr-2 h-4 w-4" />
                Copy Prompt
            </Button>
          </div>
        </>
      )}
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
          <CardContent className="space-y-2">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-3/4" />
          </CardContent>
        </div>
      </div>
       <Separator />
        <div className="p-6">
          <Skeleton className="mb-2 h-7 w-1/3" />
          <Skeleton className="mb-4 h-4 w-2/3" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="mt-4 h-9 w-32" />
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
