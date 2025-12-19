'use server';

/**
 * @fileOverview A music suggestion AI agent.
 *
 * - generateMusicSuggestions - A function that handles the music suggestion process.
 * - GenerateMusicSuggestionsInput - The input type for the generateMusicSuggestions function.
 * - GenerateMusicSuggestionsOutput - The return type for the generateMusicSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMusicSuggestionsInputSchema = z.object({
  preferences: z
    .string()
    .describe("The user's music preferences, including genres, artists, moods, and any other relevant information."),
});
export type GenerateMusicSuggestionsInput = z.infer<typeof GenerateMusicSuggestionsInputSchema>;

const GenerateMusicSuggestionsOutputSchema = z.object({
  suggestions: z
    .array(z.string())
    .describe('A list of music suggestions based on the user preferences.'),
});
export type GenerateMusicSuggestionsOutput = z.infer<typeof GenerateMusicSuggestionsOutputSchema>;

export async function generateMusicSuggestions(input: GenerateMusicSuggestionsInput): Promise<GenerateMusicSuggestionsOutput> {
  return generateMusicSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMusicSuggestionsPrompt',
  input: {schema: GenerateMusicSuggestionsInputSchema},
  output: {schema: GenerateMusicSuggestionsOutputSchema},
  prompt: `You are a personal music assistant. You will generate a list of music suggestions based on the user's preferences.

User Preferences: {{{preferences}}}

Suggestions:
`,
});

const generateMusicSuggestionsFlow = ai.defineFlow(
  {
    name: 'generateMusicSuggestionsFlow',
    inputSchema: GenerateMusicSuggestionsInputSchema,
    outputSchema: GenerateMusicSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
