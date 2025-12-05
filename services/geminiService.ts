
import { GoogleGenAI } from "@google/genai";

export async function getFinancialTip(): Promise<string> {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: "Generate a short, one-sentence financial tip that is highly relevant for someone living in Ghana. Make it encouraging and practical.",
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error fetching financial tip:", error);
    return "Remember to save a little from everything you earn. Small drops make a mighty ocean!";
  }
}
