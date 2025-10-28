'use server';
/**
 * @fileOverview This file defines a Genkit flow that generates a descriptive prompt for creating a similar photo with an AI image generator.
 *
 * - generateImagePrompt - A function that generates a descriptive prompt for an image.
 * - GenerateImagePromptInput - The input type for the generateImagePrompt function.
 * - GenerateImagePromptOutput - The return type for the generateImagePrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateImagePromptInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A photo, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GenerateImagePromptInput = z.infer<typeof GenerateImagePromptInputSchema>;

const GenerateImagePromptOutputSchema = z.object({
  imageGenerationPrompt: z.string().describe('The descriptive prompt for recreating the image.'),
});
export type GenerateImagePromptOutput = z.infer<typeof GenerateImagePromptOutputSchema>;

export async function generateImagePrompt(
  input: GenerateImagePromptInput
): Promise<GenerateImagePromptOutput> {
  return generateImagePromptFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateImagePromptPrompt',
  input: {schema: GenerateImagePromptInputSchema},
  output: {schema: GenerateImagePromptOutputSchema},
  prompt: `You are an AI assistant that specializes in creating descriptive text-to-image prompts.

Analyze the provided image and generate a detailed prompt that could be used by an AI image generator (like DALL-E, Midjourney, or Gemini) to create a similar image.

The prompt should include details about the subject, setting, lighting, style, and composition.

Image: {{media url=imageDataUri}}

Generate a detailed text-to-image prompt:
`,
});

const generateImagePromptFlow = ai.defineFlow(
  {
    name: 'generateImagePromptFlow',
    inputSchema: GenerateImagePromptInputSchema,
    outputSchema: GenerateImagePromptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
