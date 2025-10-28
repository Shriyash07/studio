'use server';

/**
 * @fileOverview A flow for generating an emotional caption for an uploaded image.
 *
 * - generateEmotionalCaption - A function that generates the emotional caption for an image.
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
  prompt: `You are an AI assistant designed to write creative and emotional image captions.
  
Analyze the image provided to identify the predominant emotion or mood.

Based on the identified emotion, generate a concise and engaging caption that reflects that emotional tone. Use no more than 50 words.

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
