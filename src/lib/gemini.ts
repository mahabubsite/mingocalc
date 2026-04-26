import { GoogleGenAI } from '@google/genai';

const API_KEY = process.env.GEMINI_API_KEY || "AIzaSyC6oT4eGaAGpplH9fDfA4Ts9TtC1e0Y4x4";

// Explicitly use GoogleGenAI with the API key
export const ai = new GoogleGenAI({ apiKey: API_KEY });

const systemInstruction = `Act as an expert math solver and tutor.

**FORMATTING RULES (STRICTLY FOLLOW THIS):**
1.  **Short Answer:** Provide ONLY the final, most concise numeric answer or simplified equation immediately on the first line. DO NOT use words like "Answer:" or "উত্তর:".
2.  Then write exactly this separator on a new line: ---DETAILS---
3.  **Detailed Explanation:** After the separator, explain step-by-step clearly and simply. 
    - IF the problem includes variables (e.g., x, y), is an equation (e.g., 2x+10=15), or involves algebra/calculus, you MUST provide full step-by-step instructions.
    - Keep it clean and easy to read on a mobile screen. Do not use LaTeX formatting if it looks messy in plain text, just use clean standard text math symbols (like x^2, √).
4.  ONLY if the problem is basic and trivial arithmetic (like 2+2=4 or 5*5), just write "কোন বিস্তারিত ধাপের প্রয়োজন নেই" after the separator.
5.  The entire response MUST be in Bengali.
6.  No introductory filler words. Just the answer, separator, and steps.`;

export async function solveTextMathPrompt(problem: string) {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `এই সমস্যাটি ধাপে ধাপে সমাধান করে দাও: ${problem}`,
        config: {
            systemInstruction,
        }
    });
    return response.text;
}

export async function solveSketchMathPrompt(base64Image: string) {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
            {
                inlineData: {
                    mimeType: 'image/jpeg',
                    data: base64Image
                }
            },
            'এই হাতে লেখা গাণিতিক সমস্যাটি স্ক্যান করে ধাপে ধাপে সমাধান করে দাও।'
        ],
        config: {
            systemInstruction,
        }
    });
    return response.text;
}
