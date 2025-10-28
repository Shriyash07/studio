'use server';

/**
 * @fileOverview A flow for generating an initial caption for an uploaded image.
 *
 * - generateInitialCaption - A function that generates the initial caption for an image.
 * - GenerateInitialCaptionInput - The input type for the generateInitialCaption function.
 * - GenerateInitialCaptionOutput - The return type for the generateInitialCaption function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInitialCaptionInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GenerateInitialCaptionInput = z.infer<typeof GenerateInitialCaptionInputSchema>;

const GenerateInitialCaptionOutputSchema = z.object({
  caption: z.string().describe('The generated caption for the image.'),
});
export type GenerateInitialCaptionOutput = z.infer<typeof GenerateInitialCaptionOutputSchema>;

export async function generateInitialCaption(
  input: GenerateInitialCaptionInput
): Promise<GenerateInitialCaptionOutput> {
  return generateInitialCaptionFlow(input);
}

const generateInitialCaptionPrompt = ai.definePrompt({
  name: 'generateInitialCaptionPrompt',
  input: {schema: GenerateInitialCaptionInputSchema},
  output: {schema: GenerateInitialCaptionOutputSchema},
  prompt: `Generate a concise and engaging caption for the following image. Be creative and describe what you see. Use no more than 50 words.\n\nImage: {{media url=photoDataUri}}`,
});

const generateInitialCaptionFlow = ai.defineFlow(
  {
    name: 'generateInitialCaptionFlow',
    inputSchema: GenerateInitialCaptionInputSchema,
    outputSchema: GenerateInitialCaptionOutputSchema,
  },
  async input => {
    const {output} = await generateInitialCaptionPrompt(input);
    return output!;
  }
);
