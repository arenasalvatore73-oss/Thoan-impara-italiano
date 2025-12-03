export interface VocabularyItem {
  italian: string;
  vietnamese: string;
  example: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number;
}

export interface DailyLesson {
  dayNumber: number;
  titleItalian: string;
  titleVietnamese: string;
  grammarExplanationVietnamese: string;
  vocabulary: VocabularyItem[];
  readingTextItalian: string;
  readingComprehensionVietnamese: string;
  quiz: QuizQuestion[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  translation?: string; // Optional translation
}

export enum AppView {
  LESSON = 'LESSON',
  CHAT = 'CHAT',
  PROFILE = 'PROFILE'
}