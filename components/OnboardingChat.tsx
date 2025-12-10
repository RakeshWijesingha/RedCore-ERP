import React, { useState, useEffect, useRef } from 'react';
import { Chat } from "@google/genai";
import { Message } from '../types';
import { createOnboardingChat } from '../services/geminiService';
import { Typewriter } from './Typewriter';
import { Send, User, Bot, Loader2 } from 'lucide-react';

interface Props {
  onComplete: (history: string) => void;
}

// Bot asks 2-3 questions per turn. 
// Turn 1: Name/Company
// Turns 2-5: Random Questions (approx 10-12 questions total)
// Turn 6: Finish.
const MAX_QUESTIONS = 6;

export const OnboardingChat: React.FC<Props> = ({ onComplete }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [questionCount, setQuestionCount] = useState(0);
  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize chat
    const initChat = async () => {
      setLoading(true);
      try {
        chatSessionRef.current = createOnboardingChat();
        // Start the conversation
        const result = await chatSessionRef.current.sendMessage({ 
          message: "System Start. Greet the user warmly in a mix of English/Singlish and ask for their Name and Company Name to get started." 
        });
        
        setMessages([{
          role: 'model',
          text: result.text || "Hi there! Welcome to RedCore. Mulinma oyage Name eka and Company name eka kiyanna puluwanda?",
          timestamp: new Date()
        }]);
      } catch (error) {
        console.error("Failed to start chat", error);
      } finally {
        setLoading(false);
      }
    };
    initChat();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !chatSessionRef.current || loading) return;

    const userMsg = input;
    setInput('');
    setLoading(true);

    const newHistory = [
      ...messages,
      { role: 'user' as const, text: userMsg, timestamp: new Date() }
    ];
    setMessages(newHistory);
    
    const nextCount = questionCount + 1;
    setQuestionCount(nextCount);

    try {
      // Automatic Close Logic
      if (nextCount >= MAX_QUESTIONS) {
        // We do NOT send the message to the bot for a reply.
        // We just capture the user's answer and finish.
        setTimeout(() => {
          onComplete(newHistory.map(m => `${m.role.toUpperCase()}: ${m.text}`).join('\n'));
        }, 800); // Small delay for UX
        return;
      }

      const result = await chatSessionRef.current.sendMessage({ message: userMsg });
      setMessages(prev => [
        ...prev,
        { role: 'model', text: result.text || "...", timestamp: new Date() }
      ]);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSend();
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full bg-brand-dark border border-brand-gray rounded-xl shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="bg-brand-black p-4 border-b border-brand-red/30 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse"></div>
          <span className="font-mono text-brand-red font-bold tracking-wider">REDCORE_AI // ONBOARDING</span>
        </div>
        <div className="text-xs text-gray-500 font-mono">
          PROGRESS: {Math.round((questionCount / MAX_QUESTIONS) * 100)}%
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              
              <div className={`w-8 h-8 rounded border flex items-center justify-center shrink-0 
                ${msg.role === 'user' ? 'bg-brand-gray border-gray-600' : 'bg-red-900/20 border-red-600'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} className="text-red-500" />}
              </div>

              <div className={`p-4 rounded-lg text-sm border 
                ${msg.role === 'user' 
                  ? 'bg-brand-gray border-gray-600 text-white' 
                  : 'bg-black border-red-900/50 text-gray-300'}`}>
                {msg.role === 'model' && idx === messages.length - 1 ? (
                  <Typewriter text={msg.text} />
                ) : (
                  msg.text
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-brand-black border-t border-brand-gray">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your response..."
            disabled={loading}
            className="flex-1 bg-brand-dark border border-brand-gray text-white px-4 py-3 rounded-md focus:outline-none focus:border-red-600 transition-colors font-mono text-sm"
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="bg-red-700 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2 rounded-md transition-colors flex items-center justify-center"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
          </button>
        </div>
      </div>
    </div>
  );
};