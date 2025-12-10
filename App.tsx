import React, { useState } from 'react';
import { OnboardingChat } from './components/OnboardingChat';
import { Dashboard } from './components/Dashboard';
import { analyzeConversation } from './services/geminiService';
import { AppState, ExtractedUserData } from './types';
import { Cpu, Loader, AlertTriangle } from 'lucide-react';

export default function App() {
  const [appState, setAppState] = useState<AppState>(AppState.WELCOME);
  const [userData, setUserData] = useState<ExtractedUserData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleStartOnboarding = () => {
    setAppState(AppState.ONBOARDING_CHAT);
  };

  const handleChatComplete = async (chatHistory: string) => {
    setAppState(AppState.ANALYZING);
    try {
      const data = await analyzeConversation(chatHistory);
      setUserData(data);
      setAppState(AppState.DASHBOARD);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze user profile. Please try again.");
      setAppState(AppState.WELCOME);
    }
  };

  if (appState === AppState.WELCOME) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black relative overflow-hidden p-6">
        {/* Background Effects */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-600 to-transparent opacity-50"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-red-900/10 via-black to-black pointer-events-none"></div>

        <div className="max-w-2xl w-full text-center relative z-10 space-y-8">
          <div className="inline-block p-4 rounded-full bg-brand-dark border border-red-900/50 mb-4 animate-pulse-fast">
            <Cpu size={48} className="text-red-600" />
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-white">
            RED<span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-800">CORE</span>
          </h1>
          
          <p className="text-gray-400 text-lg md:text-xl font-mono max-w-lg mx-auto leading-relaxed">
            Advanced ERP Initialization System. 
            <br/>
            <span className="text-red-500 text-sm mt-2 block">AI-DRIVEN PERSONA DETECTION ENABLED</span>
          </p>

          {error && (
            <div className="bg-red-900/20 border border-red-500 text-red-400 p-4 rounded-lg flex items-center justify-center gap-2 max-w-md mx-auto">
              <AlertTriangle size={18} />
              {error}
            </div>
          )}

          <button
            onClick={handleStartOnboarding}
            className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-200 bg-red-700 font-sans rounded-sm hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-600 focus:ring-offset-gray-900"
          >
            INITIALIZE SEQUENCE
            <div className="absolute inset-0 -z-10 bg-red-600 blur-lg opacity-20 group-hover:opacity-40 transition-opacity"></div>
          </button>

          <p className="text-xs text-gray-600 font-mono mt-8">
            SECURE CONNECTION • GEMINI-2.5 PROTOCOL • END-TO-END ENCRYPTED
          </p>
        </div>
      </div>
    );
  }

  if (appState === AppState.ONBOARDING_CHAT) {
    return (
      <div className="min-h-screen bg-black flex flex-col p-4 md:p-8">
        <OnboardingChat onComplete={handleChatComplete} />
      </div>
    );
  }

  if (appState === AppState.ANALYZING) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center relative">
         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
         
         <div className="flex flex-col items-center space-y-6 z-10">
           <Loader className="text-red-600 animate-spin w-16 h-16" />
           <div className="text-2xl font-bold text-white font-mono tracking-widest">
             ANALYZING NEURAL PATTERNS
           </div>
           <div className="flex space-x-1">
             <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce delay-75"></div>
             <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce delay-150"></div>
             <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce delay-300"></div>
           </div>
           <p className="text-gray-500 font-mono text-sm mt-4">
             Extracting Social Vectors...
           </p>
         </div>
      </div>
    );
  }

  if (appState === AppState.DASHBOARD && userData) {
    return <Dashboard userData={userData} />;
  }

  return null;
}