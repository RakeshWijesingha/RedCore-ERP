export interface Message {
  role: 'user' | 'model' | 'system';
  text: string;
  timestamp: Date;
}

export interface UserPersona {
  tone: string;
  formalityLevel: string;
  communicationStyle: string;
  recommendedBotPersona: string;
  summary: string;
  language: string;
  psychologicalProfile: string;
  workStyle: string;
}

export interface ExtractedUserData {
  fullName: string;
  companyName: string;
  role: string;
  persona: UserPersona;
}

export enum AppState {
  WELCOME,
  ONBOARDING_CHAT,
  ANALYZING,
  DASHBOARD
}