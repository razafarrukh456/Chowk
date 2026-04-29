import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function getConstructionEstimate(area: string, stories: string, quality: string) {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
    You are a professional construction cost estimator for a residential project.
    Provide a detailed cost estimate breakdown for a construction project with the following details:
    - Total Plot Area: ${area} sq. ft.
    - Number of Stories: ${stories}
    - Construction Quality: ${quality}

    Market Context: Use current average international standard rates (in USD) but adjusted for a developing market context if applicable.
    
    Return the response as a JSON object with the following structure:
    {
      "totalEstimatedCost": number,
      "currency": "USD",
      "breakdown": [
        { "category": "Gray Structure", "cost": number, "percentage": number, "details": "string" },
        { "category": "Finishing", "cost": number, "percentage": number, "details": "string" },
        { "category": "Labor", "cost": number, "percentage": number, "details": "string" },
        { "category": "Contingency", "cost": number, "percentage": number, "details": "string" }
      ],
      "timelineMonths": number,
      "expertTips": ["string", "string", "string"]
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    // Extract JSON from the text response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error("Failed to parse estimate results");
  } catch (error) {
    console.error("AI Estimation Error:", error);
    throw error;
  }
}
