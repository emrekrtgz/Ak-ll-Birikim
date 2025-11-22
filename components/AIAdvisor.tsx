import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Loader2, MessageCircleQuestion, Lightbulb } from 'lucide-react';
import { SavingsGoal, Transaction, AdviceMessage, ThemeColor } from '../types';
import { getFinancialAdvice } from '../services/geminiService';

interface AIAdvisorProps {
  goals: SavingsGoal[];
  transactions: Transaction[];
  goldRate: number;
  themeColor: ThemeColor;
}

const SUGGESTIONS = [
  "Genel finansal durumumu analiz et",
  "Hangi hedeflerim risk altında?",
  "Daha hızlı biriktirmek için ne yapmalıyım?",
  "Altın birikimlerim mantıklı mı?"
];

export const AIAdvisor: React.FC<AIAdvisorProps> = ({ goals, transactions, goldRate, themeColor }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<AdviceMessage[]>([
    {
      role: 'ai',
      text: 'Merhaba! Ben senin kişisel finans koçunum. Hedeflerini ve piyasa durumunu analiz ederek sana özel tavsiyeler verebilirim.',
      timestamp: new Date()
    }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: AdviceMessage = {
      role: 'user',
      text: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const responseText = await getFinancialAdvice(goals, transactions, userMsg.text, goldRate);
      
      const aiMsg: AdviceMessage = {
        role: 'ai',
        text: responseText,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: AdviceMessage = {
        role: 'ai',
        text: "Üzgünüm, şu anda bir bağlantı sorunu yaşıyorum. Lütfen biraz sonra tekrar dene.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[650px] bg-white dark:bg-slate-900 rounded-2xl shadow-xl dark:shadow-none border border-slate-100 dark:border-slate-800 overflow-hidden">
      {/* Header */}
      <div className={`bg-gradient-to-r from-${themeColor}-600 to-${themeColor}-700 p-5 flex items-center gap-4`}>
        <div className="p-2.5 bg-white/20 rounded-xl shadow-inner backdrop-blur-sm">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="font-bold text-white text-lg tracking-tight">Finans Asistanı</h3>
          <p className="text-xs text-white/80 font-medium opacity-90">Yapay zeka destekli analiz</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50 dark:bg-slate-950 scroll-smooth">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''} animate-in slide-in-from-bottom-2 duration-300`}
          >
            <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${
              msg.role === 'ai' 
                ? `bg-gradient-to-br from-${themeColor}-100 to-${themeColor}-200 dark:from-${themeColor}-900/50 dark:to-${themeColor}-800/50 text-${themeColor}-600 dark:text-${themeColor}-400 border border-${themeColor}-200 dark:border-${themeColor}-800` 
                : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
            }`}>
              {msg.role === 'ai' ? <Bot size={18} /> : <User size={18} />}
            </div>
            <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
              msg.role === 'user' 
                ? `bg-${themeColor}-600 text-white rounded-tr-none` 
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-tl-none'
            }`}>
              {msg.text.split('\n').map((line, i) => (
                <React.Fragment key={i}>
                  {line}
                  {i < msg.text.split('\n').length - 1 && <br />}
                </React.Fragment>
              ))}
              <div className={`text-[10px] mt-2 opacity-70 text-right ${msg.role === 'user' ? `text-${themeColor}-200` : 'text-slate-400'}`}>
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-3 text-slate-400 text-sm ml-12 p-2">
            <Loader2 className={`w-5 h-5 animate-spin text-${themeColor}-500`} />
            <span className="animate-pulse">Analiz ediliyor...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions Area */}
      {messages.length < 3 && !isLoading && (
         <div className="px-4 pb-2 bg-slate-50 dark:bg-slate-950 overflow-x-auto flex gap-2 no-scrollbar">
            {SUGGESTIONS.map((s, i) => (
               <button 
                key={i}
                onClick={() => handleSend(s)}
                className={`whitespace-nowrap px-3 py-2 bg-white dark:bg-slate-900 border border-${themeColor}-100 dark:border-${themeColor}-900/30 text-${themeColor}-600 dark:text-${themeColor}-400 rounded-full text-xs font-semibold hover:bg-${themeColor}-50 dark:hover:bg-${themeColor}-900/20 transition-colors shadow-sm flex items-center gap-1.5`}
               >
                 <Lightbulb size={12} />
                 {s}
               </button>
            ))}
         </div>
      )}

      {/* Input */}
      <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
        <div className={`flex items-center gap-2 bg-slate-50 dark:bg-slate-800 p-1.5 rounded-full border border-slate-200 dark:border-slate-700 focus-within:border-${themeColor}-400 dark:focus-within:border-${themeColor}-600 focus-within:ring-4 focus-within:ring-${themeColor}-100 dark:focus-within:ring-${themeColor}-900/20 transition-all`}>
          <div className="pl-3 text-slate-400">
             <MessageCircleQuestion size={20} />
          </div>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Finansal hedeflerin hakkında sor..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 px-2 py-2"
          />
          <button
            onClick={() => handleSend()}
            disabled={isLoading || !input.trim()}
            className={`p-2.5 bg-${themeColor}-600 text-white rounded-full hover:bg-${themeColor}-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md shadow-${themeColor}-200 dark:shadow-none transform active:scale-95`}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};