import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Loader2, Sparkles } from 'lucide-react';
import { AppLanguage, tr } from '../i18n';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface AdvisorChatProps {
  apiBase: string;
  language: AppLanguage;
  context: {
    location: string;
    businessCategory: string;
    marginMoney: number;
    financialSummary: Record<string, any>;
    feasibilityReport?: Record<string, any>;
    viabilityMetrics?: Record<string, any>;
  };
}

const QUICK_QUESTIONS: Record<AppLanguage, string[]> = {
  EN: [
    'What documents do I need to apply?',
    'How can I reduce seasonal risk?',
    'Am I eligible for extra subsidy?',
  ],
  HI: [
    'आवेदन के लिए कौन-से दस्तावेज़ चाहिए?',
    'मौसमी जोखिम कैसे कम करूं?',
    'क्या मुझे अतिरिक्त सब्सिडी मिल सकती है?',
  ],
  GU: [
    'અરજી માટે કયા દસ્તાવેજો જોઈએ?',
    'મોસમી જોખમ કેવી રીતે ઘટાડું?',
    'શું મને વધારાની સબસિડી મળી શકે?',
  ],
};

export default function AdvisorChat({ apiBase, language, context }: AdvisorChatProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    const updatedHistory: ChatMessage[] = [...messages, { role: 'user', text: query }];
    setMessages(updatedHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(`${apiBase}/advisor-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          language,
          context,
          history: updatedHistory.slice(-6),
        }),
      });
      const json = await res.json();
      if (json.success && json.reply) {
        setMessages((prev) => [...prev, { role: 'assistant', text: json.reply }]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', text: json.error || 'Could not reach advisor right now. Please retry.' },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            language === 'HI'
              ? 'नेटवर्क समस्या है। कृपया कनेक्शन जांचकर पुनः प्रयास करें।'
              : language === 'GU'
              ? 'નેટવર્ક સમસ્યા છે. કૃપા કરીને કનેક્શન તપાસીને ફરી પ્રયાસ કરો.'
              : 'Network issue. Please check your connection and try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="no-print">
      {/* Floating launcher button — clears footer bar on both mobile and desktop */}
      {!open && (
        <button
          id="open-advisor-chat-btn"
          onClick={() => setOpen(true)}
          aria-label={tr('askAiTitle', language)}
          className="fixed bottom-[112px] md:bottom-[76px] right-4 md:right-6 z-40 bg-[#185E20] hover:bg-[#134D1A] text-white rounded-full shadow-[0_8px_24px_rgba(24,94,32,0.35)] px-3.5 sm:px-4 py-2.5 sm:py-3 flex items-center gap-2 text-xs sm:text-sm font-bold transition-transform hover:scale-105 cursor-pointer border-2 border-[#ACF4A4]"
        >
          <MessageCircle className="w-5 h-5 text-[#ACF4A4] shrink-0" />
          <span className="hidden sm:inline whitespace-nowrap">{tr('askAiTitle', language)}</span>
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div
          id="advisor-chat-drawer"
          className="fixed bottom-[112px] md:bottom-[76px] right-4 md:right-6 z-50 w-[calc(100vw-2rem)] max-w-sm bg-white rounded-2xl shadow-2xl border border-[#C0C9BB] flex flex-col overflow-hidden h-[440px] max-h-[65vh]"
        >
          {/* Header */}
          <div className="bg-[#185E20] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-[#ACF4A4] shrink-0" />
              <div className="truncate">
                <h4 className="text-sm font-bold truncate">{tr('askAiTitle', language)}</h4>
                <p className="text-[10px] text-[#ACF4A4] truncate">
                  {context.businessCategory} · {context.location}
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1 rounded-full hover:bg-white/15 cursor-pointer"
              aria-label="Close chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-[#F8FAFB]">
            {messages.length === 0 && (
              <div className="space-y-2.5">
                <div className="bg-white border border-[#E1E3E4] rounded-xl p-3 text-xs text-[#41493E] leading-relaxed">
                  {language === 'HI'
                    ? `नमस्ते! मैं आपकी ${context.businessCategory} योजना (${context.location}) के बारे में प्रश्नों का उत्तर देने के लिए तैयार हूँ।`
                    : language === 'GU'
                    ? `નમસ્તે! હું તમારી ${context.businessCategory} યોજના (${context.location}) અંગેના પ્રશ્નોના જવાબ આપવા તૈયાર છું.`
                    : `Hello! Ask me anything about your ${context.businessCategory} plan in ${context.location}, loan eligibility, subsidies, risks, or required documents.`}
                </div>
                <div className="flex flex-col gap-1.5">
                  {QUICK_QUESTIONS[language].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="text-left text-[11px] font-semibold text-[#185E20] bg-[#E8F5E9] hover:bg-[#C8E6C9] border border-[#A5D6A7] rounded-lg px-3 py-1.5 transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#185E20] text-white rounded-br-sm'
                      : 'bg-white text-[#191C1D] border border-[#E1E3E4] rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-[#E1E3E4] rounded-2xl px-3 py-2 text-xs text-[#4C616C] flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#185E20]" />
                  <span>{language === 'HI' ? 'सोच रहा हूँ...' : language === 'GU' ? 'વિચારી રહ્યો છું...' : 'Thinking...'}</span>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-2.5 bg-white border-t border-[#E1E3E4] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={tr('askAiPlaceholder', language)}
              className="flex-1 bg-[#F2F4F5] border border-[#C0C9BB] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#185E20]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-[#185E20] hover:bg-[#134D1A] disabled:opacity-50 text-white p-2 rounded-lg cursor-pointer"
              aria-label={tr('send', language)}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
