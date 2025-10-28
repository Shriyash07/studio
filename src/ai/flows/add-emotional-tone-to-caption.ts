'use server';
/**
 * @fileOverview This file defines a Genkit flow that analyzes the emotion in an image and infuses the generated caption with a corresponding emotional tone.
 *
 * - addEmotionalToneToCaption - A function that adds emotional tone to a caption based on the image.
 * - AddEmotionalToneToCaptionInput - The input type for the addEmotionalToneToCaption function.
 * - AddEmotionalToneToCaptionOutput - The return type for the addEmotionalToneToCaption function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AddEmotionalToneToCaptionInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      'A photo, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
    ),
  caption: z.string().describe('The original caption generated for the image.'),
});
export type AddEmotionalToneToCaptionInput = z.infer<typeof AddEmotionalToneToCaptionInputSchema>;

const AddEmotionalToneToCaptionOutputSchema = z.object({
  emotionalCaption: z.string().describe('The caption infused with emotional tone.'),
});
export type AddEmotionalToneToCaptionOutput = z.infer<typeof AddEmotionalToneToCaptionOutputSchema>;

export async function addEmotionalToneToCaption(
  input: AddEmotionalToneToCaptionInput
): Promise<AddEmotionalToneToCaptionOutput> {
  return addEmotionalToneToCaptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'addEmotionalToneToCaptionPrompt',
  input: {schema: AddEmotionalToneToCaptionInputSchema},
  output: {schema: AddEmotionalToneToCaptionOutputSchema},
  prompt: `You are an AI assistant designed to infuse emotional tone into image captions.

Analyze the image provided and identify the predominant emotion or mood.

Based on the identified emotion, rewrite the provided caption to reflect that emotional tone.

Original Caption: {{{caption}}}
Image: {{media url=imageDataUri}}

Rewrite the caption to reflect the emotion conveyed by the image:
`,
});

const addEmotionalToneToCaptionFlow = ai.defineFlow(
  {
    name: 'addEmotionalToneToCaptionFlow',
    inputSchema: AddEmotionalToneToCaptionInputSchema,
    outputSchema: AddEmotionalToneToCaptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
