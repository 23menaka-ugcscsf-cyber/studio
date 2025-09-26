'use server';

/**
 * @fileOverview An AI tool that advises users on when or whether to re-invest their FD based on market trends.
 *
 * - predictReinvestment - A function that handles the FD reinvestment prediction process.
 * - PredictReinvestmentInput - The input type for the predictReinvestment function.
 * - PredictReinvestmentOutput - The return type for the predictReinvestment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictReinvestmentInputSchema = z.object({
  fdAmount: z.number().describe('The amount of the fixed deposit.'),
  interestRate: z.number().describe('The interest rate of the fixed deposit.'),
  period: z.number().describe('The period of the fixed deposit in years.'),
  compoundingFrequency: z
    .enum(['annually', 'semi-annually', 'quarterly', 'monthly'])
    .describe('The compounding frequency of the fixed deposit.'),
  marketTrends: z.string().describe('The current market trends. This can be a summary of recent news or reports.'),
});
export type PredictReinvestmentInput = z.infer<typeof PredictReinvestmentInputSchema>;

const PredictReinvestmentOutputSchema = z.object({
  reinvestAdvise: z
    .string()
    .describe(
      'Advice on whether to reinvest the FD, considering the market trends and FD details.'
    ),
});
export type PredictReinvestmentOutput = z.infer<typeof PredictReinvestmentOutputSchema>;

export async function predictReinvestment(input: PredictReinvestmentInput): Promise<PredictReinvestmentOutput> {
  return predictReinvestmentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictReinvestmentPrompt',
  input: {schema: PredictReinvestmentInputSchema},
  output: {schema: PredictReinvestmentOutputSchema},
  prompt: `You are a financial advisor providing advice on fixed deposits (FD).

  Based on the following information about the user's FD and current market trends, advise the user on whether they should reinvest their FD when it matures.

  FD Amount: {{{fdAmount}}}
  Interest Rate: {{{interestRate}}}
  Period: {{{period}}} years
  Compounding Frequency: {{{compoundingFrequency}}}
  Market Trends: {{{marketTrends}}}

  Provide a concise recommendation with a brief explanation.  Focus on the impact of the market trends on the FD reinvestment decision.
  Do not make specific predictions about the future.  Base your answer on the provided market trends.
`,
});

const predictReinvestmentFlow = ai.defineFlow(
  {
    name: 'predictReinvestmentFlow',
    inputSchema: PredictReinvestmentInputSchema,
    outputSchema: PredictReinvestmentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
