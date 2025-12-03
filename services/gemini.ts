import { GoogleGenAI, Type, Schema } from "@google/genai";
import { DailyLesson, ChatMessage } from "../types";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// -- LESSON GENERATION --

const lessonSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    dayNumber: { type: Type.INTEGER },
    titleItalian: { type: Type.STRING },
    titleVietnamese: { type: Type.STRING },
    grammarExplanationVietnamese: { type: Type.STRING },
    vocabulary: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          italian: { type: Type.STRING },
          vietnamese: { type: Type.STRING },
          example: { type: Type.STRING },
        },
        required: ["italian", "vietnamese", "example"],
      },
    },
    readingTextItalian: { type: Type.STRING },
    readingComprehensionVietnamese: { type: Type.STRING },
    quiz: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          correctAnswerIndex: { type: Type.INTEGER },
        },
        required: ["question", "options", "correctAnswerIndex"],
      },
    },
  },
  required: [
    "titleItalian",
    "titleVietnamese",
    "grammarExplanationVietnamese",
    "vocabulary",
    "readingTextItalian",
    "quiz",
  ],
};

export const generateLesson = async (day: number, topic?: string): Promise<DailyLesson | null> => {
  const model = "gemini-2.5-flash";
  const prompt = `
    Create a daily Italian lesson for a Vietnamese speaker preparing for the B1 Citizenship exam (Cittadinanza).
    Level: B1 (Intermediate).
    Day: ${day}.
    Topic Focus: ${topic || "General B1 Citizenship Topic (Civics, Daily Life, Work, Health, Bureaucracy)"}.

    Requirements:
    1. Explanations must be in Vietnamese.
    2. Reading text should be related to Italian culture or civic duties (approx 100 words).
    3. Quiz should test the reading or grammar.
    4. Provide 5 key vocabulary words.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: lessonSchema,
        temperature: 0.4, 
      },
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text) as DailyLesson;
  } catch (error) {
    console.error("Lesson generation failed:", error);
    return null;
  }
};

// -- CHAT TUTOR --

export const sendMessageToTutor = async (
  history: ChatMessage[],
  newMessage: string
): Promise<string> => {
  const model = "gemini-2.5-flash"; // Fast model for chat
  
  // Construct conversation history for context
  const historyParts = history.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }]
  }));

  // Add the new message
  historyParts.push({
    role: 'user',
    parts: [{ text: newMessage }]
  });

  const systemInstruction = `
    You are 'Sofia', a friendly and patient Italian tutor helping a Vietnamese student reach B1 level for Italian citizenship.
    
    Rules:
    1. Speak primarily in Italian (B1 level - simple, clear, but correct).
    2. If the user makes a mistake, gently correct them in Italian, but you can explain complex grammar rules in Vietnamese if the user seems confused or asks for it.
    3. Keep responses concise (under 3-4 sentences) to keep the conversation flowing.
    4. Encouraging tone.
    5. If the user speaks Vietnamese, translate to Italian and answer in Italian.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: historyParts,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text || "Mi dispiace, non ho capito. Può ripetere?";
  } catch (error) {
    console.error("Chat failed:", error);
    return "Errore di connessione. Riprova più tardi.";
  }
};

export const translateText = async (text: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Translate the following Italian text to Vietnamese accurately:\n\n"${text}"`
        });
        return response.text || "";
    } catch (e) {
        return "";
    }
}