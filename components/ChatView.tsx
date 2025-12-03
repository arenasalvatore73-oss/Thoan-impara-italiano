import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { sendMessageToTutor, translateText } from '../services/gemini';
import { Send, User, Bot, Languages, Mic, MicOff } from 'lucide-react';

const ChatView: React.FC = () => {
  const [history, setHistory] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Ciao! Sono Sofia, la tua insegnante di italiano. Sei pronta a praticare? (Xin chào! Tôi là Sofia, giáo viên tiếng Ý của bạn. Bạn đã sẵn sàng luyện tập chưa?)',
      timestamp: Date.now()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [translatingId, setTranslatingId] = useState<string | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, isTyping]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputValue,
      timestamp: Date.now()
    };

    setHistory(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    const replyText = await sendMessageToTutor(history, inputValue);

    const botMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: replyText,
      timestamp: Date.now()
    };

    setIsTyping(false);
    setHistory(prev => [...prev, botMsg]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleTranslate = async (id: string, text: string) => {
      setTranslatingId(id);
      const translation = await translateText(text);
      setHistory(prev => prev.map(msg => 
        msg.id === id ? { ...msg, translation } : msg
      ));
      setTranslatingId(null);
  }

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] bg-gray-50">
      {/* Header */}
      <div className="bg-white p-4 shadow-sm border-b border-gray-100 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
                <Bot size={24} />
            </div>
            <div>
                <h2 className="font-bold text-gray-800">Sofia AI</h2>
                <p className="text-xs text-green-600 font-medium">Online - B1 Tutor</p>
            </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        {history.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] rounded-2xl p-4 shadow-sm relative group ${
              msg.role === 'user' 
                ? 'bg-primary-600 text-white rounded-br-none' 
                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
            }`}>
              <p className="whitespace-pre-wrap">{msg.text}</p>
              
              {/* Translation Display */}
              {msg.translation && (
                  <div className="mt-2 pt-2 border-t border-gray-100/20 text-sm italic opacity-90">
                      🇻🇳 {msg.translation}
                  </div>
              )}

              {/* Tools for Bot Messages */}
              {msg.role === 'model' && !msg.translation && (
                  <button 
                    onClick={() => handleTranslate(msg.id, msg.text)}
                    className="absolute -bottom-6 left-0 text-xs text-gray-400 hover:text-primary-600 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition"
                  >
                    {translatingId === msg.id ? 'Translating...' : <><Languages size={12} /> Dịch sang tiếng Việt</>}
                  </button>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
             <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex gap-2 items-center">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
             </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100">
        <div className="flex items-center gap-2 bg-gray-50 rounded-full px-4 py-2 border border-gray-200 focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-100 transition">
          <input
            type="text"
            className="flex-1 bg-transparent border-none outline-none text-gray-800 placeholder-gray-400 py-2"
            placeholder="Scrivi qui... (Viết tin nhắn...)"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim() || isTyping}
            className="p-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition shadow-sm"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatView;