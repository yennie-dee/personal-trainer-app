import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, X } from 'lucide-react';
import { ChatMessage, generateWorkoutFromAI } from '../services/aiService';
import { Workout } from '../types';

interface ChatInterfaceProps {
  onWorkoutGenerated?: (workout: Workout) => void;
  apiKey?: string;
  onApiKeyChange?: (key: string) => void;
}

export function ChatInterface({ onWorkoutGenerated, apiKey, onApiKeyChange }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: "Hey! 👋 I'm your AI personal trainer. I can help you create custom workouts, answer questions about exercises, and guide you through your fitness journey. What would you like to do today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showApiKeyInput, setShowApiKeyInput] = useState(!apiKey || apiKey.trim() === '');
  const [tempApiKey, setTempApiKey] = useState(apiKey || '');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      console.log('Sending message with API key present:', !!apiKey, 'Key length:', apiKey?.length);
      const { workout, response } = await generateWorkoutFromAI(
        userMessage.content,
        messages,
        apiKey
      );

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (workout && onWorkoutGenerated) {
        // Small delay to show the message first
        setTimeout(() => {
          onWorkoutGenerated(workout);
        }, 500);
      }
    } catch (error) {
      console.error('Error generating response:', error);
      const errorDetails = error instanceof Error ? error.message : 'Unknown error';
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: `I'm sorry, I encountered an error: ${errorDetails}. Please check the browser console for more details, or try again.`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSaveApiKey = () => {
    if (onApiKeyChange) {
      onApiKeyChange(tempApiKey);
      setShowApiKeyInput(false);
    }
  };

  const quickPrompts = [
    "Create today's workout",
    "What equipment do I have?",
    "Show me a leg-focused workout",
    "I want to focus on upper body",
  ];

  return (
    <div className="flex flex-col h-full bg-white border border-vercel-gray-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="bg-vercel-black p-4 text-white border-b border-vercel-gray-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white/10 rounded-md flex items-center justify-center">
              <Sparkles size={16} />
            </div>
            <div>
              <h3 className="font-semibold text-sm">AI Personal Trainer</h3>
              <p className="text-xs text-vercel-gray-400">
                {apiKey && apiKey.trim() ? 'AI Powered' : 'Basic Mode'}
              </p>
            </div>
          </div>
          {(!apiKey || apiKey.trim() === '') && (
            <button
              onClick={() => setShowApiKeyInput(!showApiKeyInput)}
              className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-md transition-colors font-medium"
            >
              {showApiKeyInput ? 'Hide' : 'Add API Key'}
            </button>
          )}
        </div>
      </div>

      {/* API Key Input */}
      {showApiKeyInput && (
        <div className="p-4 bg-vercel-gray-50 border-b border-vercel-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-medium text-vercel-gray-700">OpenAI API Key (optional):</span>
            <button
              onClick={() => setShowApiKeyInput(false)}
              className="ml-auto text-vercel-gray-500 hover:text-vercel-gray-700"
            >
              <X size={14} />
            </button>
          </div>
          <div className="flex gap-2">
            <input
              type="password"
              value={tempApiKey}
              onChange={(e) => setTempApiKey(e.target.value)}
              placeholder="sk-..."
              className="flex-1 px-3 py-2 border border-vercel-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-vercel-black"
            />
            <button
              onClick={handleSaveApiKey}
              className="px-4 py-2 bg-vercel-black text-white rounded-md hover:bg-vercel-gray-800 transition-colors text-sm font-medium"
            >
              Save
            </button>
          </div>
          <p className="text-xs text-vercel-gray-600 mt-2">
            Add your OpenAI API key for full AI capabilities. Get one at{' '}
            <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-vercel-black hover:underline font-medium">
              platform.openai.com
            </a>
          </p>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-vercel-gray-50">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex gap-3 ${
              message.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {message.role === 'assistant' && (
              <div className="w-7 h-7 bg-vercel-black rounded-md flex items-center justify-center flex-shrink-0">
                <Bot size={14} className="text-white" />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-md p-3 border ${
                message.role === 'user'
                  ? 'bg-vercel-black text-white border-vercel-black'
                  : 'bg-white text-vercel-black border-vercel-gray-200'
              }`}
            >
              <div className="whitespace-pre-wrap text-sm leading-relaxed">
                {message.content}
              </div>
              <div
                className={`text-xs mt-2 ${
                  message.role === 'user' ? 'text-vercel-gray-300' : 'text-vercel-gray-500'
                }`}
              >
                {message.timestamp.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            </div>
            {message.role === 'user' && (
              <div className="w-7 h-7 bg-vercel-gray-300 rounded-md flex items-center justify-center flex-shrink-0">
                <User size={14} className="text-vercel-gray-600" />
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3 justify-start">
            <div className="w-7 h-7 bg-vercel-black rounded-md flex items-center justify-center">
              <Bot size={14} className="text-white" />
            </div>
            <div className="bg-white rounded-md p-3 border border-vercel-gray-200">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-vercel-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-1.5 h-1.5 bg-vercel-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-1.5 h-1.5 bg-vercel-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts */}
      {messages.length === 1 && (
        <div className="px-4 pt-2 pb-2 border-t border-vercel-gray-200 bg-vercel-gray-50">
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((prompt, index) => (
              <button
                key={index}
                onClick={() => {
                  setInput(prompt);
                  setTimeout(() => handleSend(), 100);
                }}
                className="px-3 py-1.5 text-xs bg-white border border-vercel-gray-300 rounded-md hover:bg-vercel-gray-50 hover:border-vercel-gray-400 transition-colors font-medium"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-vercel-gray-200 bg-white">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything about workouts, exercises, or form..."
            className="flex-1 px-4 py-2.5 border border-vercel-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-vercel-black text-sm"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="px-5 py-2.5 bg-vercel-black text-white rounded-md hover:bg-vercel-gray-800 transition-colors disabled:bg-vercel-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

