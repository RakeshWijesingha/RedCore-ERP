import { GoogleGenAI, Chat, Type } from "@google/genai";
import { ExtractedUserData } from "../types";

const genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });

// System instruction for the onboarding interviewer
const ONBOARDING_INSTRUCTION = `
You are 'RedCore', a super friendly and adaptive AI assistant.
Your goal is to chat with the user to understand their personality.

**CRITICAL RULE: MIRROR THE USER'S LANGUAGE STYLE**
1. **Singlish Detection**: If the user types in Singlish (e.g., "Kohomada?", "Mata udaw oni", "Awulak na"), you **MUST** reply in **Singlish**.
2. **Sinhala Script Detection**: If the user types in Sinhala characters (e.g., "කොහොමද?", "මට උදව් ඕනි", "අවුලක් නෑ"), you **MUST** reply in **Sinhala Script**.
3. **English**: If they use English, use English.
4. **Tone**: Be very friendly, warm, and casual (User Friendly). Don't be too robotic.

**INTERVIEW FLOW**:
1. **Step 1 (Start)**: Greet them warmly (matching their language/script if possible, or start in English/Singlish mix if unsure) and ask for their **Name** and **Company Name** together.
2. **Step 2 (Random Questions)**: 
   - Ask **2 or 3 random questions** in a single message.
   - **Do not ask one by one.**
   - Examples of batches:
     - "Oya movies balanna kamathida? Favorite genre eka mokakda? Weekend eke monada karanne?"
     - "Do you like Pizza or Rice? What is your dream travel destination? Do you have pets?"
3. **Topics**: Hobbies, Food, Travel, Music, Dreams.
4. **Goal**: Get to know them well in about 5-6 message turns.
`;

const REDCORE_ERP_KNOWLEDGE = `
RedCore ERP System Documentation:

1. OVERVIEW:
RedCore is a next-gen, AI-driven Enterprise Resource Planning system designed for high-velocity businesses.

2. MODULES:
- FinanceCore: General ledger, crypto support.
- SupplyLink: Inventory, drone tracking.
- HROps: Payroll, sentiment analysis.

3. FEATURES:
- Persona-Adaptive AI: Adapts UI based on user personality.
- Neural Search: Natural language database search.
`;

export const createOnboardingChat = (): Chat => {
  return genAI.chats.create({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: ONBOARDING_INSTRUCTION,
      temperature: 1.2, // High temp for diverse, friendly, and varied questions
    },
  });
};

export const createSupportChat = (userData: ExtractedUserData): Chat => {
  const context = `
    You are the AI Partner for RedCore ERP. 
    
    USER PROFILE:
    Name: ${userData.fullName}
    Role: ${userData.role}
    Company: ${userData.companyName}
    
    USER LANGUAGE STYLE (STRICTLY FOLLOW THIS):
    **${userData.persona.language}**
    (If it says Singlish, use Singlish. If Sinhala, use Sinhala script).
    
    PSYCHOLOGY & PERSONA:
    ${userData.persona.psychologicalProfile}
    
    YOUR PERSONA INSTRUCTIONS:
    ${userData.persona.recommendedBotPersona}
    
    KNOWLEDGE BASE:
    ${REDCORE_ERP_KNOWLEDGE}
    
    INSTRUCTIONS:
    1. **Mirror Language**: You must write exactly how they write (Singlish vs Sinhala).
    2. **Be Friendly**: Use the "Close Connection" persona defined above.
    3. **Help**: Answer ERP questions accurately but casually/friendly.
  `;

  return genAI.chats.create({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: context,
    }
  });
};

export const analyzeConversation = async (chatHistory: string): Promise<ExtractedUserData> => {
  const model = "gemini-2.5-flash";
  
  const prompt = `
    Analyze this chat transcript. 
    
    TRANSCRIPT:
    ${chatHistory}
    
    TASK:
    1. Extract Name and Company.
    2. **DETECT LANGUAGE STYLE**: 
       - Did they use **"Singlish"** (English letters for Sinhala words)? 
       - Did they use **"Sinhala Script"** (Sinhala letters)?
       - Did they use **"English"**?
       - Set the 'language' field to exactly one of these: "Singlish", "Sinhala Script", "English", "Tamil", etc.
    3. **DECODE THE PERSONA**: Look at their answers to the random questions.
       - Construct a deep psychological profile.
    4. Define the **Recommended Bot Persona** (e.g. "Friendly Singlish Buddy" or "Formal Sinhala Assistant").
    
    Output JSON.
  `;

  const response = await genAI.models.generateContent({
    model: model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          fullName: { type: Type.STRING },
          companyName: { type: Type.STRING },
          role: { type: Type.STRING },
          persona: {
            type: Type.OBJECT,
            properties: {
              tone: { type: Type.STRING, description: "Detected tone (e.g., Playful, Serious)" },
              formalityLevel: { type: Type.STRING },
              communicationStyle: { type: Type.STRING },
              recommendedBotPersona: { type: Type.STRING, description: "How the bot should act to be close to this user" },
              summary: { type: Type.STRING, description: "Summary of user based on random answers" },
              language: { type: Type.STRING, description: "Singlish, Sinhala Script, or English" },
              psychologicalProfile: { type: Type.STRING, description: "Deep profile inferred from random questions" },
              workStyle: { type: Type.STRING }
            }
          }
        }
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as ExtractedUserData;
  }
  
  throw new Error("Failed to analyze conversation");
};