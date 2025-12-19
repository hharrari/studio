'use server';

/**
 * @fileOverview This file implements the AI DJ tool flow, which suggests music based on genre, tempo, and key compatibility.
 *
 * - aiDjTool - A function that suggests music mixes based on user preferences.
 * - AiDjToolInput - The input type for the aiDjTool function.
 * - AiDjToolOutput - The return type for the aiDjTool function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiDjToolInputSchema = z.object({
  genre: z.string().describe('The genre of music to mix.'),
  tempo: z.string().describe('The desired tempo of the music mix (e.g., fast, slow, moderate).'),
  key: z.string().describe('The desired key of the music mix (e.g., C major, A minor).'),
  userPreferences: z
    .string()
    .optional()
    .describe('Any additional user preferences for the music mix.'),
});

export type AiDjToolInput = z.infer<typeof AiDjToolInputSchema>;

const AiDjToolOutputSchema = z.object({
  suggestedTracks: z.array(z.string()).describe('A list of suggested music tracks for the mix.'),
  mixDescription: z.string().describe('A description of the suggested music mix.'),
});

export type AiDjToolOutput = z.infer<typeof AiDjToolOutputSchema>;

export async function aiDjTool(input: AiDjToolInput): Promise<AiDjToolOutput> {
  return aiDjToolFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiDjToolPrompt',
  input: {schema: AiDjToolInputSchema},
  output: {schema: AiDjToolOutputSchema},
  prompt: `You are an AI DJ assistant that generates suggestions for music mixes based on user preferences.

  Consider the following criteria when creating your mix:
  Genre: {{{genre}}}
  Tempo: {{{tempo}}}
  Key: {{{key}}}
  User Preferences: {{{userPreferences}}}

  Suggest tracks that fit well together and create a seamless and engaging music experience.  Return the result in the format specified by the schema.  Include a description of the mix.`,
});

const aiDjToolFlow = ai.defineFlow(
  {
    name: 'aiDjToolFlow',
    inputSchema: AiDjToolInputSchema,
    outputSchema: AiDjToolOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
