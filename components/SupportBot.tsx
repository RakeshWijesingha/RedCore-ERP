import React, { useState, useEffect, useRef } from 'react';
import { Chat } from "@google/genai";
import { Message, ExtractedUserData } from '../types';
import { createSupportChat } from '../services/geminiService';
import { Typewriter } from './Typewriter';
import { Send, Bot, X, MessageSquare, Minimize2, Maximize2, Loader2 } from 'lucide-react';

interface Props {
  userData: ExtractedUserData;
}

export const SupportBot: React.FC<Props> = ({ userData }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (userData && !chatSessionRef.current) {
      chatSessionRef.current = createSupportChat(userData);
      
      const generateGreeting = async () => {
        setLoading(true);
        try {
          // Ask the model to generate the welcome message in the correct language
          const result = await chatSessionRef.current?.sendMessage({ 
            message: "System Event: The user has opened the chat window. Generate a short, professional welcome back message in their preferred language." 
          });
          
          setMessages([{
            role: 'model',
            text: result?.text || `Welcome back, ${userData.fullName}.`,
            timestamp: new Date()
          }]);
        } catch (error) {
          console.error("Failed to generate greeting", error);
          setMessages([{
            role: 'model',
            text: `Welcome back, ${userData.fullName}.`,
            timestamp: new Date()
          }]);
        } finally {
          setLoading(false);
        }
      };
      
      generateGreeting();
    }
  }, [userData]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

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

    try {
      const result = await chatSessionRef.current.sendMessage({ message: userMsg });
      setMessages(prev => [
        ...prev,
        { role: 'model', text: result.text || "I apologize, I didn't catch that.", timestamp: new Date() }
      ]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [
        ...prev,
        { role: 'model', text: "Connection error. Please try again.", timestamp: new Date() }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSend();
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-16 h-16 bg-red-700 hover:bg-red-600 rounded-full flex items-center justify-center shadow-lg shadow-red-900/50 transition-all duration-300 z-50 group border border-red-500"
      >
        <MessageSquare className="text-white group-hover:scale-110 transition-transform" size={28} />
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-black animate-pulse"></div>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-96 h-[500px] flex flex-col bg-brand-dark border border-red-900/50 rounded-xl shadow-2xl shadow-black z-50 overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-300">
      
      {/* Header */}
      <div className="bg-red-900/20 backdrop-blur-md p-4 border-b border-red-900/30 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Bot size={20} className="text-red-500" />
          <div>
            <h3 className="text-sm font-bold text-white">REDCORE ASSISTANT</h3>
            <p className="text-[10px] text-red-400 font-mono">ONLINE // {userData.persona.tone.toUpperCase()} MODE</p>
          </div>
        </div>
        <button 
          onClick={() => setIsOpen(false)}
          className="text-gray-400 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/80">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-lg text-sm border 
              ${msg.role === 'user' 
                ? 'bg-brand-gray border-gray-600 text-white rounded-br-none' 
                : 'bg-red-950/30 border-red-900/50 text-gray-200 rounded-bl-none'}`}>
              {msg.role === 'model' && idx === messages.length - 1 ? (
                <Typewriter text={msg.text} speed={15} />
              ) : (
                msg.text
              )}
            </div>
          </div>
        ))}
        {loading && (
           <div className="flex justify-start">
             <div className="bg-red-950/30 border border-red-900/50 p-3 rounded-lg rounded-bl-none">
                <Loader2 size={16} className="text-red-500 animate-spin" />
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 bg-brand-dark border-t border-brand-gray flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about RedCore ERP..."
          className="flex-1 bg-black border border-brand-gray text-white text-sm px-3 py-2 rounded focus:outline-none focus:border-red-600 transition-colors"
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className="bg-red-700 hover:bg-red-600 text-white p-2 rounded transition-colors disabled:opacity-50"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};