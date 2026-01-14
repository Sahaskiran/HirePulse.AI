import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, InterviewFeedback, IdealAnswerBlueprint } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

const safeJsonParse = (text: string) => {
  try {
    const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanText);
  } catch (e) {
    console.error("JSON Parse Error:", text);
    throw new Error("AI response malformed. Please try again.");
  }
};

export const performFullAnalysis = async (resumeText: string, targetRole?: string): Promise<AnalysisResult> => {
  const ai = getAI();

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Act as a lightning-fast Senior Technical Recruiter. 
    
    TASK: 
    1. CONCLUDE the single best-fit primary target role.
    2. GENERATE EXACTLY 3 high-probability job matches that the resume is suited for. 
       - Match 1: The "Direct Fit" (closest match to current experience).
       - Match 2: The "Growth Role" (next level up or leadership).
       - Match 3: The "Pivot/Niche" (adjacent field where skills transfer perfectly).
    3. Perform a HIGH-SPEED analysis of the resume for ATS compatibility.
    4. Identify EXACT resume corrections with punchy, actionable suggestions.
    
    CRITICAL: Be extremely concise. Use data-driven insights only.

    CONTEXT: ${targetRole ? `Targeting: "${targetRole}".` : "No target provided. Define best career path."}

    RESUME CONTENT:
    ---
    ${resumeText}
    ---`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          suggestedTargetRole: { type: Type.STRING },
          ats: {
            type: Type.OBJECT,
            properties: {
              overallScore: { type: Type.NUMBER },
              readability: { type: Type.NUMBER },
              keywordOptimization: { type: Type.NUMBER },
              formatting: { type: Type.NUMBER },
              suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
              matchedKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              criteriaBreakdown: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    score: { type: Type.NUMBER },
                    weight: { type: Type.NUMBER }
                  }
                }
              },
              topSkills: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    level: { type: Type.NUMBER }
                  }
                }
              }
            }
          },
          resumeCorrections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                section: { type: Type.STRING },
                issue: { type: Type.STRING },
                suggestion: { type: Type.STRING },
                impact: { type: Type.STRING, enum: ["High", "Medium", "Low"] }
              }
            }
          },
          skillGaps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                skill: { type: Type.STRING },
                current: { type: Type.NUMBER },
                required: { type: Type.NUMBER }
              }
            }
          },
          jobMatches: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                company: { type: Type.STRING },
                location: { type: Type.STRING },
                matchPercentage: { type: Type.NUMBER },
                missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                description: { type: Type.STRING },
                suitabilityReason: { type: Type.STRING }
              }
            }
          },
          insights: { type: Type.STRING }
        },
        required: ["suggestedTargetRole", "ats", "skillGaps", "jobMatches", "insights", "resumeCorrections"]
      }
    }
  });

  return safeJsonParse(response.text) as AnalysisResult;
};

export const generateInterviewQuestion = async (role: string, level: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a high-impact interview question for a ${level} ${role}. Be direct.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          category: { type: Type.STRING },
          suggestedAnswer: { type: Type.STRING }
        },
        required: ["question", "category", "suggestedAnswer"]
      }
    }
  });
  return safeJsonParse(response.text);
};

export const generateIdealAnswer = async (question: string, role: string, level: string): Promise<IdealAnswerBlueprint> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Rapidly blueprint the ideal answer for: "${question}" (Role: ${level} ${role}).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          interviewerGoal: { type: Type.STRING },
          recommendedFramework: { type: Type.STRING },
          keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          sampleAnswer: { type: Type.STRING }
        },
        required: ["interviewerGoal", "recommendedFramework", "keyPoints", "sampleAnswer"]
      }
    }
  });
  return safeJsonParse(response.text) as IdealAnswerBlueprint;
};

export const evaluateInterviewResponse = async (question: string, userAnswer: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Quickly score this interview response. Question: "${question}", Answer: "${userAnswer}".`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          summary: { type: Type.STRING },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
          sampleAnswer: { type: Type.STRING }
        },
        required: ["score", "summary", "strengths", "improvements", "sampleAnswer"]
      }
    }
  });
  return safeJsonParse(response.text) as InterviewFeedback;
};