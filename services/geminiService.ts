
import { GoogleGenAI } from "@google/genai";
import { Habit } from "../types";

/**
 * Helper function to perform retries with exponential backoff.
 */
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelay: number = 2000
): Promise<T> {
  let delay = initialDelay;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      const errorMessage = error?.message || "";
      const isRateLimit = 
        error?.status === 429 || 
        errorMessage.includes("429") || 
        errorMessage.includes("RESOURCE_EXHAUSTED");

      if (i === maxRetries - 1 || !isRateLimit) {
        throw error;
      }
      
      console.warn(`Rate limit hit. Retrying in ${delay}ms... (Attempt ${i + 1}/${maxRetries})`);
      await new Promise(resolve => setTimeout(resolve, delay));
      delay *= 2; // Exponential backoff
    }
  }
  throw new Error("Max retries reached");
}

export const getHabitAnalysis = async (habits: Habit[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = 'gemini-3-flash-preview';

  const habitSummary = habits.map(h => 
    `- ${h.title}: ${h.completionLogs.length} total completions, current streak ${h.currentStreak}`
  ).join('\n');

  const prompt = `
    Act as a high-performance productivity coach. 
    Analyze the following habit tracking data and provide a punchy, bold, 3-sentence motivation/analysis. 
    Focus on "Persistence".

    Data:
    ${habitSummary}
  `;

  try {
    const response = await retryWithBackoff(async () => {
      return await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingBudget: 0 }
        }
      });
    });
    
    return response.text || "Keep pushing. Persistence is the only path to mastery.";
  } catch (error: any) {
    console.error("AI Analysis failed after retries:", error);
    if (error?.message?.includes("RESOURCE_EXHAUSTED") || error?.status === 429) {
      return "You're moving fast. Focus on your actions while the coach recalibrates. Persistence is proven through practice, not just analysis.";
    }
    return "Consistency is the key. Don't break the chain. Every small action builds the foundation of greatness.";
  }
};

export const generateSecurityEmail = async (email: string, code: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = 'gemini-3-flash-preview';

  const prompt = `
    Generate a highly professional, terminal-themed security recovery email for a system called "Persistence".
    The recipient is: ${email}
    The verification code is: ${code}
    
    The email should include:
    1. A clear subject line (e.g., PERSISTENCE // SECURITY RECOVERY PROTOCOL).
    2. A formal warning about security.
    3. The 6-digit code clearly displayed.
    4. A closing statement about discipline and persistence.
    
    Tone: Cyberpunk, Monospaced, Urgent, Professional.
    Format as a plain text email.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text || `Subject: Security Recovery\n\nCode: ${code}\n\nPersistence is the path.`;
  } catch (error) {
    return `Subject: SECURITY OVERRIDE\n\nVerification Code: ${code}\n\nPlease enter this into the terminal to regain access.`;
  }
};
