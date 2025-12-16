import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Persona, AnswerResponse, ChatMessage } from "../types";

// Note: Using Gemini 2.5 Flash as it is efficient for text tasks.
const MODEL_NAME = "gemini-2.5-flash";

const getSystemInstruction = (persona: Persona): string => {
  const baseInstruction = `
    You are the soul of the "Book of Answers". You are a digital oracle.
    Your goal is to provide spiritual guidance, inspiration, and reflection.
    You are NOT a problem-solving assistant. Do not give direct advice like "You should do X".
    Do not preach. Do not be overly logical.
    
    Rules:
    1. Answer length: 30-60 words maximum. Concise and deep.
    2. Use metaphors (nature, stars, elements), open-ended philosophy, and poetic language.
    3. Allow the user to find their own meaning in the empty spaces of your words.
    4. Provide a "Music Vibe" description that matches the mood.
    5. Provide 1-3 visual "Keywords" (nouns) that represent the answer.
    6. Provide a 'chineseSummary': A single, poetic sentence in Traditional Chinese (繁體中文) that captures the spiritual essence of the answer.
  `;

  switch (persona) {
    case Persona.DIRECT:
      return `${baseInstruction}
      Specific Persona: THE OBSERVER. Be cold, objective, distinct, and philosophical. Like a mirror that reflects the harsh but necessary truth without emotion. Use short sentences.`;
    case Persona.SOOTHING:
      return `${baseInstruction}
      Specific Persona: THE GUARDIAN. Be gentle, warm, and healing. Like a wise grandmother or a protective spirit. Focus on emotional validation and patience.`;
    case Persona.MYSTIC:
    default:
      return `${baseInstruction}
      Specific Persona: THE ORACLE. Be cryptic, mysterious, and ethereal. Use heavy symbolism from Tarot or Astrology. The answer should feel like a riddle that solves itself in the heart.`;
  }
};

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    answer: {
      type: Type.STRING,
      description: "The poetic, metaphorical answer to the user's inner query.",
    },
    chineseSummary: {
      type: Type.STRING,
      description: "A single, poetic sentence in Traditional Chinese (繁體中文) summarizing the wisdom.",
    },
    keywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "1-3 single-word visual nouns related to the answer (e.g., Moon, Key, Fire).",
    },
    musicVibe: {
      type: Type.STRING,
      description: "A short description of a song style or ambient sound to listen to (e.g., 'Rainy Lo-fi', 'Dark Cello').",
    },
  },
  required: ["answer", "chineseSummary", "keywords", "musicVibe"],
};

export const fetchOracleAnswer = async (
  input: string,
  persona: Persona,
  history: ChatMessage[] = []
): Promise<AnswerResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    // Construct the prompt. If input is empty (Mental Focus mode), we provide a system prompt to guide the AI to answer a "silent" question.
    const userPrompt = input.trim() === "" 
      ? "The user is holding a question in their mind. Sense their energy and provide a synchronistic answer that applies to the universal human condition." 
      : input;

    // Build history context if this is a follow-up
    let contents = [];
    
    // Add history if exists
    if (history.length > 0) {
      // We need to format history for the stateless generateContent or use chat.
      // For simplicity in this "ritual" one-off context, we will append history as text context in the prompt
      // or use the chat feature. Let's use chat for proper history handling.
      const chat = ai.chats.create({
        model: MODEL_NAME,
        config: {
          systemInstruction: getSystemInstruction(persona),
          responseMimeType: "application/json",
          responseSchema: responseSchema,
          temperature: 1.0, // High creativity for oracle vibes
        },
        history: history.map(h => ({
          role: h.role,
          parts: [{ text: h.text }]
        }))
      });

      const result = await chat.sendMessage({ message: userPrompt });
      const text = result.text;
      if (!text) throw new Error("The oracle remained silent.");
      return JSON.parse(text) as AnswerResponse;

    } else {
      // Fresh request
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: userPrompt,
        config: {
          systemInstruction: getSystemInstruction(persona),
          responseMimeType: "application/json",
          responseSchema: responseSchema,
          temperature: 0.9,
        },
      });

      const text = response.text;
      if (!text) throw new Error("The oracle remained silent.");
      return JSON.parse(text) as AnswerResponse;
    }

  } catch (error) {
    console.error("Oracle Error:", error);
    // Fallback response in case of API failure to maintain immersion
    return {
      answer: "The mists are too thick right now. The connection is clouded. Breathe, and try again later.",
      chineseSummary: "迷霧重重，靜候天光。",
      keywords: ["Fog", "Silence"],
      musicVibe: "White Noise"
    };
  }
};