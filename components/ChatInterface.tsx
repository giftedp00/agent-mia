import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Evidence } from '../types';
import { Send, Cpu, Paperclip, Minimize2, Maximize2 } from 'lucide-react';
import { Chat, GenerateContentResponse } from "@google/genai";
import { createInvestigationChat, sendEvidenceContext } from '../services/geminiService';

interface ChatInterfaceProps {
  evidence: Evidence[];
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ evidence }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      role: 'model',
      text: 'MIIA System Online. Evidence knowledge base initialized. Ready for query.',
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const chatRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const prevEvidenceLength = useRef(0);

  // Initialize Chat
  useEffect(() => {
    if (!chatRef.current) {
      chatRef.current = createInvestigationChat();
    }
  }, []);

  // Sync Evidence Context
  useEffect(() => {
    const syncEvidence = async () => {
      if (evidence.length > prevEvidenceLength.current && chatRef.current) {
        // Only send new context if new evidence is added
        // Ideally we filter for *new* items, but for now we re-sync context occasionally or just on load
        // A better approach for a robust app is to track synced IDs.
        // For this demo, we assume the user uploads, then chats.
        // We can manually trigger a context refresh silently.
      }
      prevEvidenceLength.current = evidence.length;
    };
    syncEvidence();
  }, [evidence]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  const handleSendMessage = async () => {
    if (!input.trim() || !chatRef.current) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    try {
      // Inject evidence context if it's the first real query or if recently changed
      // We'll construct a prompt that includes references if needed, 
      // but relying on the chat history (which we might need to prime if this is the first msg)
      
      // If this is the first user message, let's prepend the evidence summary silently
      if (messages.length === 1 && evidence.length > 0) {
         await sendEvidenceContext(chatRef.current, evidence);
      }

      const result = await chatRef.current.sendMessageStream({ message: userMsg.text });
      
      let fullResponseText = '';
      const responseId = (Date.now() + 1).toString();
      
      // Optimistic response entry
      setMessages(prev => [...prev, {
        id: responseId,
        role: 'model',
        text: '',
        timestamp: Date.now()
      }]);

      for await (const chunk of result) {
        const chunkText = (chunk as GenerateContentResponse).text;
        if (chunkText) {
          fullResponseText += chunkText;
          setMessages(prev => prev.map(msg => 
            msg.id === responseId ? { ...msg, text: fullResponseText } : msg
          ));
        }
      }
      
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: "CRITICAL ERROR: Connection to neural core interrupted. " + (error as Error).message,
        timestamp: Date.now(),
        isError: true
      }]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-700">
      {/* Chat Header */}
      <div className="h-14 border-b border-slate-700 flex items-center justify-between px-4 bg-slate-800/50 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <Cpu className="text-cyan-400" size={20} />
          <h2 className="text-slate-200 font-mono text-sm tracking-wider font-bold">MIIA COMMAND LINE</h2>
        </div>
        <div className="flex items-center gap-2 text-slate-500">
           <span className="text-xs font-mono">{evidence.length} EVIDENCE UNITS LOADED</span>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-sm flex items-center justify-center shrink-0 ${
              msg.role === 'model' ? 'bg-cyan-900/50 text-cyan-400' : 'bg-slate-700 text-slate-300'
            }`}>
              {msg.role === 'model' ? <Cpu size={16} /> : <div className="font-mono text-xs">OP</div>}
            </div>
            
            <div className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`px-4 py-3 rounded-sm text-sm font-mono leading-relaxed whitespace-pre-wrap ${
                msg.role === 'model' 
                  ? 'bg-slate-800/80 text-cyan-50 border border-slate-700 shadow-lg' 
                  : 'bg-slate-700/50 text-slate-200 border border-slate-600'
              } ${msg.isError ? 'border-red-500/50 text-red-200 bg-red-900/20' : ''}`}>
                {msg.text}
              </div>
              <span className="text-[10px] text-slate-600 mt-1 font-mono">
                {new Date(msg.timestamp).toLocaleTimeString()}
              </span>
            </div>
          </div>
        ))}
        {isThinking && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-sm bg-cyan-900/50 text-cyan-400 flex items-center justify-center shrink-0 animate-pulse">
              <Cpu size={16} />
            </div>
            <div className="flex items-center gap-1 h-8">
              <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce"></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-slate-800/30 border-t border-slate-700">
        <div className="relative flex items-end gap-2 bg-slate-900 border border-slate-700 rounded-md p-2 focus-within:border-cyan-500/50 focus-within:ring-1 focus-within:ring-cyan-500/20 transition-all">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Input command or query..."
            className="w-full bg-transparent text-slate-200 placeholder-slate-600 text-sm font-mono resize-none focus:outline-none max-h-32 min-h-[40px] py-2"
            rows={1}
          />
          <div className="flex gap-1 pb-1">
             <button disabled className="p-2 text-slate-500 hover:text-cyan-400 hover:bg-slate-800 rounded transition-colors" title="Attach context (Auto-handled)">
                <Paperclip size={18} />
             </button>
             <button 
                onClick={handleSendMessage}
                disabled={!input.trim() || isThinking}
                className="p-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded shadow-lg shadow-cyan-900/20 transition-all"
             >
                <Send size={18} />
             </button>
          </div>
        </div>
        <div className="flex justify-between items-center mt-2 px-1">
            <span className="text-[10px] text-slate-500 font-mono">MODEL: GEMINI-2.5-FLASH // LATENCY: LOW</span>
            <span className="text-[10px] text-slate-500 font-mono">SECURE CONNECTION // ENCRYPTED</span>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
