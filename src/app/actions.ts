"use server";

import { predictReinvestment, type PredictReinvestmentInput, type PredictReinvestmentOutput } from "@/ai/flows/maturity-prediction";

export async function getReinvestmentAdvice(input: PredictReinvestmentInput): Promise<PredictReinvestmentOutput> {
    try {
        const result = await predictReinvestment(input);
        return result;
    } catch (error) {
        console.error("Error getting reinvestment advice:", error);
        // In a real app, you might want to log this error to a monitoring service.
        return { reinvestAdvise: "Sorry, I was unable to generate advice at this moment. Please check the market trends input or try again later." };
    }
}
