import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

export interface ResumeAnalysisResult {
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  recommendedRoles: string[];
}

export async function analyzeResumeWithGemini(
  resumeText: string,
  jobRole: string,
  company: string
): Promise<ResumeAnalysisResult> {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }

  const prompt = `
You are an expert ATS (Applicant Tracking System) and technical recruiter for ${company}.
Review the following resume for a ${jobRole} position.

Resume:
${resumeText.substring(0, 10000)}

Return ONLY valid JSON in this format:
{
  "strengths": [],
  "weaknesses": [],
  "suggestions": [],
  "recommendedRoles": []
}
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
  });

  let text = response.text ?? "";
  
  // Remove markdown code blocks if the model wrapped the JSON
  text = text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();

  return JSON.parse(text) as ResumeAnalysisResult;
}