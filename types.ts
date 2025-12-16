export enum Persona {
  MYSTIC = 'Mystic', // Mysterious, poetic, nature metaphors
  DIRECT = 'Direct', // Cold, objective, philosophical
  SOOTHING = 'Soothing' // Gentle, guardian-like, emotional support
}

export interface AnswerResponse {
  answer: string;
  chineseSummary: string;
  keywords: string[];
  musicVibe: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export type AppState = 'INTRO' | 'INPUT' | 'FOCUSING' | 'FETCHING' | 'REVEALED';