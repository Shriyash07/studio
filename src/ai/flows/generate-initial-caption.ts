'use server';

/**
 * @fileOverview A flow for generating an emotional caption and a text-to-image prompt for an uploaded image.
 *
 * - generateEmotionalCaption - A function that generates the emotional caption and image prompt for an image.
 * - GenerateEmotionalCaptionInput - The input type for the generateEmotionalCaption function.
 * - GenerateEmotionalCaptionOutput - The return type for the generateEmotionalCaption function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateEmotionalCaptionInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GenerateEmotionalCaptionInput = z.infer<typeof GenerateEmotionalCaptionInputSchema>;

const GenerateEmotionalCaptionOutputSchema = z.object({
  emotionalCaption: z.string().describe('The generated caption with emotional tone.'),
  imageGenerationPrompt: z
    .string()
    .describe('A descriptive prompt for recreating the image with a text-to-image AI.'),
});
export type GenerateEmotionalCaptionOutput = z.infer<typeof GenerateEmotionalCaptionOutputSchema>;

export async function generateEmotionalCaption(
  input: GenerateEmotionalCaptionInput
): Promise<GenerateEmotionalCaptionOutput> {
  return generateEmotionalCaptionFlow(input);
}

const generateEmotionalCaptionPrompt = ai.definePrompt({
  name: 'generateEmotionalCaptionPrompt',
  input: {schema: GenerateEmotionalCaptionInputSchema},
  output: {schema: GenerateEmotionalCaptionOutputSchema},
  prompt: `You are an AI assistant designed to write creative and emotional image captions and also generate descriptive text-to-image prompts.
  
Analyze the image provided.

First, identify the predominant emotion or mood. Based on that emotion, generate a concise and engaging caption that reflects the emotional tone. The caption should be no more than 50 words.

Second, generate a detailed text-to-image prompt that could be used by an AI image generator (like DALL-E, Midjourney, or Gemini) to create a similar image. This prompt should include details about the subject, setting, lighting, style, and composition.

Image: {{media url=photoDataUri}}`,
});

const generateEmotionalCaptionFlow = ai.defineFlow(
  {
    name: 'generateEmotionalCaptionFlow',
    inputSchema: GenerateEmotionalCaptionInputSchema,
    outputSchema: GenerateEmotionalCaptionOutputSchema,
  },
  async input => {
    const {output} = await generateEmotionalCaptionPrompt(input);
    return output!;
  }
);
